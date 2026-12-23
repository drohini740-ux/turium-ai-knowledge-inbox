
import { useState, useEffect } from "react";
import "./App.css";

const API_URL = "http://localhost:4000";

function App() {
  const [items, setItems] = useState([]);

  // Note form
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  // Website URL form
  const [url, setUrl] = useState("");

  // Ask AI form
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState([]);
  const [asking, setAsking] = useState(false);

  // Loading and messages
  const [loading, setLoading] = useState(false);
  const [urlLoading, setUrlLoading] = useState(false);
  const [queryLoading, setQueryLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  

  // Fetch all saved items
  const fetchItems = async () => {
    try {
      setFetching(true);

      const response = await fetch(`${API_URL}/items`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to fetch saved items.");
      }

      setItems(result.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setFetching(false);
    }
  };

  // Load saved items when application starts
  useEffect(() => {
    fetchItems();
  }, []);

  // Save a new note
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!content.trim()) {
      setError("Please enter note content.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setMessage("");

      const response = await fetch(`${API_URL}/ingest`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title: title.trim() || "Untitled Note",
          content: content.trim()
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to save note.");
      }

      setMessage("Note saved successfully!");
      setTitle("");
      setContent("");

      await fetchItems();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
// Ask questions using saved knowledge
const handleAskQuestion = async (e) => {
  e.preventDefault();

  if (!question.trim()) {
    setError("Please enter a question.");
    return;
  }

  try {
    setAsking(true);
    setError("");
    setAnswer("");
    setSources([]);

    const response = await fetch(`${API_URL}/query`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        question: question.trim()
      })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.message || "Unable to get an answer."
      );
    }

    setAnswer(result.answer || "");
    setSources(result.sources || []);

  } catch (err) {
    setError(err.message);
  } finally {
    setAsking(false);
  }
};

  // Ingest a website URL
  const handleUrlSubmit = async (e) => {
    e.preventDefault();

    if (!url.trim()) {
      setError("Please enter a website URL.");
      return;
    }

    try {
      setUrlLoading(true);
      setError("");
      setMessage("");

      const response = await fetch(`${API_URL}/ingest/url`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          url: url.trim()
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save website content.");
      }

      setMessage("Website content saved successfully!");
      setUrl("");

      await fetchItems();
    } catch (err) {
      setError(err.message);
    } finally {
      setUrlLoading(false);
    }
  };



  return (
    <div className="app-container">

      {/* Sidebar */}
      <aside className="sidebar">
        <h2 className="logo">Turium AI</h2>

        <p className="sidebar-subtitle">
          KNOWLEDGE INBOX
        </p>

        <nav>
          <a href="#home" className="nav-link active">
            Dashboard
          </a>

          <a href="#add-content" className="nav-link">
            Add Content
          </a>

          <a href="#saved-items" className="nav-link">
            Saved Items
          </a>

          <a href="#ask-ai" className="nav-link">
            Ask AI
          </a>
        </nav>

        <div className="sidebar-footer">
          Your personal knowledge assistant
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content" id="home">

        <header className="top-header">
          <div>
            <h1>AI Knowledge Inbox</h1>
            <p>Save, organize and explore your knowledge.</p>
          </div>

          <div className="status">
            Personal Workspace
          </div>
        </header>

        {/* Global Messages */}
        {error && (
          <p className="error-message">
            {error}
          </p>
        )}

        {message && (
          <p className="success-message">
            {message}
          </p>
        )}

        {/* Add Note Section */}
        <section className="content-card" id="add-content">
          <div className="section-heading">
            <div>
              <h2>Add a Note</h2>
              <p>Save your own notes and information.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="title">Note Title</label>

              <input
                id="title"
                type="text"
                placeholder="Enter note title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="content">Note Content</label>

              <textarea
                id="content"
                rows="5"
                placeholder="Write your notes here..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="primary-button"
              disabled={loading}
            >
              {loading ? "Saving..." : "+ Save Note"}
            </button>
          </form>
        </section>

        {/* Website URL Section */}
        <section className="content-card">
          <div className="section-heading">
            <div>
              <h2>Save Website</h2>
              <p>Import useful information from a website URL.</p>
            </div>
          </div>

          <form onSubmit={handleUrlSubmit}>
            <div className="form-group">
              <label htmlFor="url">Website URL</label>

              <input
                id="url"
                type="url"
                placeholder="https://example.com/article"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="primary-button"
              disabled={urlLoading}
            >
              {urlLoading ? "Importing..." : "+ Import Website"}
            </button>
          </form>
        </section>

        {/* Saved Items Section */}
        <section className="content-card" id="saved-items">
          <div className="section-heading">
            <div>
              <h2>Saved Items</h2>
              <p>Your collected notes and website resources.</p>
            </div>

            <span className="item-count">
              {items.length} Items
            </span>
          </div>

          {fetching ? (
            <p className="empty-message">
              Loading saved items...
            </p>
          ) : items.length === 0 ? (
            <p className="empty-message">
              No saved items yet. Add your first note!
            </p>
          ) : (
            <div className="items-list">
              {items.map((item) => (
                <article className="item-card" key={item.id}>
                  <div className="item-header">
                    <h3>{item.title || "Untitled Note"}</h3>

                    <span className="item-type">
                      {item.source_type || "note"}
                    </span>
                  </div>

                 <p className="item-content">
  {item.content.length > 250
    ? item.content.substring(0, 250) + "..."
    : item.content}
</p>
                  {item.source_url && (
                    <p>
                      <a
                        href={item.source_url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Open original website
                      </a>
                    </p>
                  )}

                  <div className="item-footer">
                    <span>
                      {item.created_at
                        ? new Date(item.created_at).toLocaleString()
                        : ""}
                    </span>

                    <span>#{item.id}</span>
                  </div>
                </article>
              ))}
            </div>
          )}

          <button
            type="button"
            className="primary-button"
            onClick={fetchItems}
            disabled={fetching}
          >
            {fetching ? "Refreshing..." : "Refresh Items"}
          </button>
        </section>

       {/* Ask AI Section */}
<section className="content-card" id="ask-ai">

  <div className="section-heading">
    <div>
      <h2>Ask AI</h2>
      <p>
        Ask questions based on your saved notes and websites.
      </p>
    </div>
  </div>

  <form onSubmit={handleAskQuestion}>

    <div className="form-group">

      <label htmlFor="question">
        Your Question
      </label>

      <textarea
        id="question"
        rows="3"
        placeholder="Example: What is React and how is it used?"
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
      />

    </div>

    <button
      type="submit"
      className="primary-button"
      disabled={asking}
    >
      {asking ? "Searching..." : "Ask Question"}
    </button>

  </form>

  {/* Answer */}
  {answer && (
    <div className="answer-section">

      <h3>AI Answer</h3>

      <p>{answer}</p>

    </div>
  )}

  {/* Sources */}
  {sources.length > 0 && (
    <div className="sources-section">

      <h3>Sources</h3>

      {sources.map((source, index) => (

        <article
          className="item-card"
          key={source.itemId}
        >

          <h4>{index + 1}. {source.title}</h4>

          <p>{source.snippet}</p>

          <small>
            Source Type: {source.sourceType}
          </small>

          <br />

          <small>
            Similarity: {(source.similarity * 100).toFixed(2)}%
          </small>

        </article>

      ))}

    </div>
  )}

</section>

      </main>
    </div>
  );
}

export default App;
