import { useEffect, useState } from "react";

const emptyForm = {
  title: "",
  platform: "",
  episodesWatched: "0",
  status: "Plan to Watch",
};

async function readResponse(response) {
  const responseText = await response.text();
  let data = {};

  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      if (response.ok) {
        throw new Error("The server returned an invalid response.");
      }
    }
  }

  if (!response.ok) {
    const error = new Error(
      data.message || `Request failed with status ${response.status}.`
    );
    error.status = response.status;
    throw error;
  }

  return data;
}

function App() {
  const [shows, setShows] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  async function loadShows() {
    setIsLoading(true);
    try {
      const response = await fetch("/api/shows");
      const data = await readResponse(response);
      setShows(data);
      setLoadFailed(false);
      setError("");
    } catch (requestError) {
      setLoadFailed(true);
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadShows();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSaving) {
      return;
    }

    setError("");
    setIsSaving(true);

    const payload = {
      ...form,
      episodesWatched: Number(form.episodesWatched),
    };
    const url = editingId ? `/api/shows/${editingId}` : "/api/shows";

    try {
      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      await readResponse(response);
      cancelEdit();
      await loadShows();
    } catch (requestError) {
      if (requestError.status === 404 && editingId) {
        await loadShows();
        cancelEdit();
      }
      setError(requestError.message);
    } finally {
      setIsSaving(false);
    }
  }

  function startEdit(show) {
    setEditingId(show._id);
    setForm({
      title: show.title,
      platform: show.platform,
      episodesWatched: String(show.episodesWatched),
      status: show.status,
    });
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteShow(id) {
    setError("");

    try {
      const response = await fetch(`/api/shows/${id}`, { method: "DELETE" });
      await readResponse(response);
      await loadShows();
    } catch (requestError) {
      if (requestError.status === 404) {
        await loadShows();
        if (editingId === id) {
          cancelEdit();
        }
      }
      setError(requestError.message);
    }
  }

  return (
    <main className="page">
      <header className="page-header">
        <p className="eyebrow">YOUR NEXT EPISODE</p>
        <h1>Anime Watchlist</h1>
        <p className="intro">
          Keep track of what you are watching and what is up next.
        </p>
      </header>

      <section className="panel" aria-labelledby="form-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">WATCHLIST ENTRY</p>
            <h2 id="form-heading">{editingId ? "Edit a show" : "Add a show"}</h2>
          </div>
        </div>

        <form className="show-form" onSubmit={handleSubmit}>
          <label>
            Title
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Fullmetal Alchemist"
              required
            />
          </label>

          <label>
            Platform
            <input
              name="platform"
              value={form.platform}
              onChange={handleChange}
              placeholder="e.g. Crunchyroll"
              required
            />
          </label>

          <label>
            Episodes watched
            <input
              name="episodesWatched"
              type="number"
              min="0"
              step="1"
              value={form.episodesWatched}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Status
            <select name="status" value={form.status} onChange={handleChange}>
              <option>Watching</option>
              <option>Completed</option>
              <option>Plan to Watch</option>
            </select>
          </label>

          <div className="form-actions">
            <button className="primary-button" type="submit" disabled={isSaving}>
              {isSaving
                ? "Saving..."
                : editingId
                  ? "Save changes"
                  : "Add to watchlist"}
            </button>
            {editingId && (
              <button
                className="secondary-button"
                type="button"
                onClick={cancelEdit}
              >
                Cancel edit
              </button>
            )}
          </div>
        </form>

        {error && (
          <p className="message error-message" role="alert">
            {error}
          </p>
        )}
      </section>

      <section className="panel list-panel" aria-labelledby="list-heading">
        <div className="section-heading list-heading">
          <div>
            <p className="eyebrow">YOUR COLLECTION</p>
            <h2 id="list-heading">Shows to keep up with</h2>
          </div>
          <span className="count-badge">
            {shows.length} {shows.length === 1 ? "show" : "shows"}
          </span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Title</th>
                <th scope="col">Platform</th>
                <th scope="col">Episodes watched</th>
                <th scope="col">Status</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td className="empty-row" colSpan="5">Loading your watchlist...</td>
                </tr>
              ) : loadFailed ? (
                <tr>
                  <td className="empty-row" colSpan="5">
                    Could not load your watchlist.{" "}
                    <button className="text-button" type="button" onClick={loadShows}>
                      Try again
                    </button>
                  </td>
                </tr>
              ) : shows.length === 0 ? (
                <tr>
                  <td className="empty-row" colSpan="5">
                    No shows yet. Add one above to get started.
                  </td>
                </tr>
              ) : (
                shows.map((show) => (
                  <tr key={show._id}>
                    <td className="title-cell">{show.title}</td>
                    <td>{show.platform}</td>
                    <td>{show.episodesWatched}</td>
                    <td>
                      <span className={`status-pill status-${show.status.toLowerCase().replaceAll(" ", "-")}`}>
                        {show.status}
                      </span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          className="text-button"
                          type="button"
                          onClick={() => startEdit(show)}
                        >
                          Edit
                        </button>
                        <button
                          className="text-button delete-button"
                          type="button"
                          onClick={() => deleteShow(show._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <footer>Small steps, one episode at a time.</footer>
    </main>
  );
}

export default App;
