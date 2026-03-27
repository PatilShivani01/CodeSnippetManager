import { useState, useEffect } from "react";
import "./App.css";

function App() {
  // Auth State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [loginUsername, setLoginUsername] = useState("");

  // Snippet State
  const [snippets, setSnippets] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("");
  const [selectedCollection, setSelectedCollection] = useState("");
  const [isAddingSnippet, setIsAddingSnippet] = useState(false);
  const [editingSnippet, setEditingSnippet] = useState(null);

  // UI State
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [sortOption, setSortOption] = useState("newest"); // newest, oldest, favorites
  const [expandedSnippetId, setExpandedSnippetId] = useState(null);
  const [toast, setToast] = useState(null);
  const [selectedTags, setSelectedTags] = useState(new Set());

  // Form State
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    code: "",
    language: "",
    tags: "",
    collection: "",
  });

  const languages = [
    "JavaScript",
    "Python",
    "Java",
    "C++",
    "C#",
    "PHP",
    "Ruby",
    "Go",
    "Rust",
    "TypeScript",
    "HTML",
    "CSS",
    "SQL",
    "Bash",
    "React",
    "Vue",
    "Other",
  ];
  const collections = [
    "Algorithms",
    "React",
    "Vue",
    "Utils",
    "API",
    "Database",
    "Security",
    "Testing",
  ];
  const codeThemes = ["Light", "Dark", "Monokai", "Dracula"];

  // Initialize
  useEffect(() => {
    const savedSnippets = localStorage.getItem("codeSnippets");
    const savedDarkMode = localStorage.getItem("darkMode");
    const savedUser = localStorage.getItem("currentUser");

    if (savedSnippets) setSnippets(JSON.parse(savedSnippets));
    if (savedDarkMode) setDarkMode(JSON.parse(savedDarkMode));
    if (savedUser) {
      setUsername(savedUser);
      setIsLoggedIn(true);
    }
  }, []);

  // Persist data
  useEffect(() => {
    localStorage.setItem("codeSnippets", JSON.stringify(snippets));
  }, [snippets]);

  useEffect(() => {
    localStorage.setItem("darkMode", JSON.stringify(darkMode));
    document.documentElement.setAttribute(
      "data-theme",
      darkMode ? "dark" : "light",
    );
  }, [darkMode]);

  // Toast notification
  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Login handler
  const handleLogin = (e) => {
    e.preventDefault();
    if (loginUsername.trim()) {
      setUsername(loginUsername);
      setIsLoggedIn(true);
      localStorage.setItem("currentUser", loginUsername);
      setLoginUsername("");
      showToast(`Welcome, ${loginUsername}!`);
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUsername("");
    localStorage.removeItem("currentUser");
    showToast("Logged out successfully");
  };

  // Snippet operations
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingSnippet) {
      setSnippets((prev) =>
        prev.map((snippet) =>
          snippet.id === editingSnippet.id
            ? {
                ...formData,
                id: editingSnippet.id,
                isFavorite: editingSnippet.isFavorite,
                createdAt: editingSnippet.createdAt,
                updatedAt: new Date().toISOString(),
                tags: formData.tags
                  .split(",")
                  .map((tag) => tag.trim())
                  .filter(Boolean),
              }
            : snippet,
        ),
      );
      showToast("Snippet updated successfully!");
    } else {
      const newSnippet = {
        ...formData,
        id: Date.now().toString(),
        isFavorite: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        tags: formData.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
      };
      setSnippets((prev) => [...prev, newSnippet]);
      showToast("Snippet added successfully!");
    }
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      code: "",
      language: "",
      tags: "",
      collection: "",
    });
    setIsAddingSnippet(false);
    setEditingSnippet(null);
  };

  const handleEdit = (snippet) => {
    setEditingSnippet(snippet);
    setFormData({
      title: snippet.title,
      description: snippet.description,
      code: snippet.code,
      language: snippet.language,
      tags: snippet.tags.join(", "),
      collection: snippet.collection || "",
    });
    setIsAddingSnippet(true);
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this snippet?")) {
      setSnippets((prev) => prev.filter((snippet) => snippet.id !== id));
      showToast("Snippet deleted");
    }
  };

  const toggleFavorite = (id) => {
    setSnippets((prev) =>
      prev.map((snippet) =>
        snippet.id === id
          ? { ...snippet, isFavorite: !snippet.isFavorite }
          : snippet,
      ),
    );
  };

  const copyToClipboard = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      showToast("Copied to clipboard ✅", "success");
    } catch (err) {
      showToast("Failed to copy", "error");
    }
  };

  const exportSnippets = () => {
    const dataStr = JSON.stringify(snippets, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `code-snippets-${new Date().toISOString().split("T")[0]}.json`;
    link.click();
    showToast("Snippets exported!");
  };

  const importSnippets = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const imported = JSON.parse(event.target.result);
          if (Array.isArray(imported)) {
            setSnippets((prev) => [...prev, ...imported]);
            showToast(`Imported ${imported.length} snippets!`);
          }
        } catch (err) {
          showToast("Invalid JSON file", "error");
        }
      };
      reader.readAsText(file);
    }
  };

  // Get all unique tags
  const getAllTags = () => {
    const tags = new Set();
    snippets.forEach((snippet) => {
      snippet.tags.forEach((tag) => tags.add(tag));
    });
    return Array.from(tags);
  };

  // Filter snippets
  const filteredSnippets = snippets.filter((snippet) => {
    const matchesSearch =
      !searchTerm ||
      snippet.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      snippet.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      snippet.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      snippet.tags.some((tag) =>
        tag.toLowerCase().includes(searchTerm.toLowerCase()),
      );

    const matchesLanguage =
      !selectedLanguage || snippet.language === selectedLanguage;
    const matchesCollection =
      !selectedCollection || snippet.collection === selectedCollection;
    const matchesFavorite = !showFavoritesOnly || snippet.isFavorite;
    const matchesTags =
      selectedTags.size === 0 ||
      snippet.tags.some((tag) => selectedTags.has(tag));

    return (
      matchesSearch &&
      matchesLanguage &&
      matchesCollection &&
      matchesFavorite &&
      matchesTags
    );
  });

  // Sort snippets
  const sortedSnippets = [...filteredSnippets].sort((a, b) => {
    if (sortOption === "newest")
      return new Date(b.createdAt) - new Date(a.createdAt);
    if (sortOption === "oldest")
      return new Date(a.createdAt) - new Date(b.createdAt);
    if (sortOption === "favorites")
      return (b.isFavorite ? 1 : 0) - (a.isFavorite ? 1 : 0);
    return 0;
  });

  // Login UI
  if (!isLoggedIn) {
    return (
      <div className={`login-container ${darkMode ? "dark" : "light"}`}>
        <div className="login-box">
          <h1>📝 Code Snippet Manager</h1>
          <p>Your personal code snippet library</p>
          <form onSubmit={handleLogin}>
            <input
              type="text"
              placeholder="Enter your name"
              value={loginUsername}
              onChange={(e) => setLoginUsername(e.target.value)}
              className="login-input"
              autoFocus
            />
            <button type="submit" className="login-btn">
              Get Started
            </button>
          </form>
          <p className="demo-hint">💡 Tip: Use any name to get started</p>
        </div>
      </div>
    );
  }

  const allTags = getAllTags();

  return (
    <div className={`app ${darkMode ? "dark" : "light"}`}>
      {/* Toast Notification */}
      {toast && (
        <div className={`toast toast-${toast.type}`}>{toast.message}</div>
      )}

      {/* Header */}
      <header className="header">
        <div className="header-left">
          <h1>📝 Code Snippet Manager</h1>
          <p className="user-greeting">
            Welcome, <strong>{username}</strong>!
          </p>
        </div>
        <div className="header-right">
          <button
            className="theme-toggle"
            onClick={() => setDarkMode(!darkMode)}
            title={`Switch to ${darkMode ? "light" : "dark"} mode`}
          >
            {darkMode ? "☀️" : "🌙"}
          </button>
          <button className="add-btn" onClick={() => setIsAddingSnippet(true)}>
            + Add Snippet
          </button>
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      {/* Stats Bar */}
      <div className="stats-bar">
        <span>
          📊 Total: {snippets.length} | ⭐ Favorites:{" "}
          {snippets.filter((s) => s.isFavorite).length}
        </span>
      </div>

      {/* Filters & Controls */}
      <div className="controls-panel">
        <div className="search-bar">
          <input
            type="text"
            placeholder="🔍 Search snippets by title, code, tags..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="filter-group">
          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            className="filter-select"
          >
            <option value="">All Languages</option>
            {languages.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>

          <select
            value={selectedCollection}
            onChange={(e) => setSelectedCollection(e.target.value)}
            className="filter-select"
          >
            <option value="">All Collections</option>
            {collections.map((col) => (
              <option key={col} value={col}>
                {col}
              </option>
            ))}
          </select>

          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
            className="filter-select"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="favorites">Favorites First</option>
          </select>

          <button
            className={`filter-btn ${showFavoritesOnly ? "active" : ""}`}
            onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
          >
            ⭐ Favorites
          </button>

          <button className="export-btn" onClick={exportSnippets}>
            📥 Export
          </button>

          <label className="import-btn">
            📤 Import
            <input
              type="file"
              accept=".json"
              onChange={importSnippets}
              style={{ display: "none" }}
            />
          </label>
        </div>

        {/* Tag Filter */}
        {allTags.length > 0 && (
          <div className="tag-filter">
            <p className="tag-filter-title">Filter by tags:</p>
            <div className="tags-list">
              {allTags.map((tag) => (
                <button
                  key={tag}
                  className={`tag-filter-btn ${selectedTags.has(tag) ? "active" : ""}`}
                  onClick={() => {
                    const newTags = new Set(selectedTags);
                    if (newTags.has(tag)) {
                      newTags.delete(tag);
                    } else {
                      newTags.add(tag);
                    }
                    setSelectedTags(newTags);
                  }}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {isAddingSnippet && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>{editingSnippet ? "✏️ Edit Snippet" : "➕ Add New Snippet"}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Title *</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g., Quick Sort Algorithm"
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows="3"
                  placeholder="Describe what this snippet does..."
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Language *</label>
                  <select
                    name="language"
                    value={formData.language}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Language</option>
                    {languages.map((lang) => (
                      <option key={lang} value={lang}>
                        {lang}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Collection</label>
                  <select
                    name="collection"
                    value={formData.collection}
                    onChange={handleInputChange}
                  >
                    <option value="">No Collection</option>
                    {collections.map((col) => (
                      <option key={col} value={col}>
                        {col}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Tags (comma-separated)</label>
                <input
                  type="text"
                  name="tags"
                  value={formData.tags}
                  onChange={handleInputChange}
                  placeholder="e.g., sorting, algorithm, easy"
                />
                {allTags.length > 0 && (
                  <div className="tag-suggestions">
                    <small>Suggestions:</small>
                    <div className="suggestions-list">
                      {allTags.map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          className="suggestion-tag"
                          onClick={() => {
                            if (!formData.tags.includes(tag)) {
                              setFormData((prev) => ({
                                ...prev,
                                tags: prev.tags ? `${prev.tags}, ${tag}` : tag,
                              }));
                            }
                          }}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="form-group">
                <label>Code *</label>
                <textarea
                  name="code"
                  value={formData.code}
                  onChange={handleInputChange}
                  rows="12"
                  required
                  className="code-input"
                  placeholder="Paste your code here..."
                />
              </div>

              <div className="form-actions">
                <button type="submit" className="submit-btn">
                  {editingSnippet ? "💾 Update" : "➕ Add"} Snippet
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="cancel-btn"
                >
                  ✕ Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Snippets Grid */}
      <div className="snippets-grid">
        {sortedSnippets.length === 0 ? (
          <div className="empty-state">
            <p>
              📭 No snippets found.{" "}
              {snippets.length === 0
                ? "Create your first snippet!"
                : "Try adjusting your filters."}
            </p>
          </div>
        ) : (
          sortedSnippets.map((snippet) => {
            const isExpanded = expandedSnippetId === snippet.id;
            const codeLines = snippet.code.split("\n");
            const isLongCode = codeLines.length > 8;
            const displayCode = isExpanded
              ? snippet.code
              : codeLines.slice(0, 8).join("\n");

            return (
              <div key={snippet.id} className="snippet-card">
                <div className="snippet-header">
                  <div className="snippet-title-section">
                    <h3 className="snippet-title">{snippet.title}</h3>
                    <button
                      className={`favorite-btn ${snippet.isFavorite ? "active" : ""}`}
                      onClick={() => toggleFavorite(snippet.id)}
                      title={
                        snippet.isFavorite
                          ? "Remove from favorites"
                          : "Add to favorites"
                      }
                    >
                      {snippet.isFavorite ? "⭐" : "☆"}
                    </button>
                  </div>
                  <span className="language-badge">{snippet.language}</span>
                </div>

                {snippet.description && (
                  <p className="description">{snippet.description}</p>
                )}

                {snippet.collection && (
                  <div className="collection-badge">
                    📂 {snippet.collection}
                  </div>
                )}

                {snippet.tags.length > 0 && (
                  <div className="tags">
                    {snippet.tags.map((tag, idx) => (
                      <button
                        key={idx}
                        className="tag clickable-tag"
                        onClick={() => {
                          const newTags = new Set(selectedTags);
                          if (newTags.has(tag)) {
                            newTags.delete(tag);
                          } else {
                            newTags.add(tag);
                          }
                          setSelectedTags(newTags);
                          setSearchTerm("");
                        }}
                        title="Click to filter by this tag"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                )}

                <pre className="code-block">
                  <code>{displayCode}</code>
                </pre>

                {isLongCode && (
                  <button
                    className="expand-btn"
                    onClick={() =>
                      setExpandedSnippetId(isExpanded ? null : snippet.id)
                    }
                  >
                    {isExpanded ? "▼ Show less" : "▲ Show more"}
                  </button>
                )}

                <div className="snippet-actions">
                  <button
                    className="copy-btn"
                    onClick={() => copyToClipboard(snippet.code)}
                    title="Copy code to clipboard"
                  >
                    📋 Copy
                  </button>
                  <button
                    className="edit-btn"
                    onClick={() => handleEdit(snippet)}
                    title="Edit this snippet"
                  >
                    ✏️ Edit
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(snippet.id)}
                    title="Delete this snippet"
                  >
                    🗑️ Delete
                  </button>
                </div>

                <div className="snippet-date">
                  📅 Created: {new Date(snippet.createdAt).toLocaleDateString()}
                  {snippet.updatedAt !== snippet.createdAt && (
                    <>
                      {" "}
                      | Updated:{" "}
                      {new Date(snippet.updatedAt).toLocaleDateString()}
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default App;
