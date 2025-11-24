import React, { useState, useEffect } from "react";
import AudioUploader from "./components/audioUploader/audioUploader";
import AudioList from "./components/audioList/audioList";
import AudioPlayer from "./components/audioPlayer/audioPlayer";
import UseLocalStorage from "./utils/useLocalStorage";

export default function App() {
  // persist songs in localStorage so refresh doesn't lose them
  const [songs, setSongs] = UseLocalStorage("songs_v1", []);
  const [currentIndex, setCurrentIndex] = UseLocalStorage("currentIndex_v1", 0);
  const [view, setView] = UseLocalStorage("view_v1", "grid"); // 'grid' or 'table'

  useEffect(() => {
    // if songs list emptied, reset currentIndex
    if (songs.length === 0) setCurrentIndex(0);
    else if (currentIndex >= songs.length) setCurrentIndex(0);
  }, [songs, currentIndex, setCurrentIndex]);

  const addSong = (file) => {
    const newSong = {
      id: Date.now() + Math.random().toString(36).slice(2, 7),
      name: file.name,
      fileURL: URL.createObjectURL(file),
      size: file.size,
      raw: file, // holds File object (not serializable in localStorage) -> we only keep it in memory
    };

    // Avoid duplicate by object URL or name
    setSongs((prev) => [...prev, newSong]);
  };

  const updateSongName = (id, newName) => {
    setSongs((prev) => prev.map((s) => (s.id === id ? { ...s, name: newName } : s)));
  };

  const removeSong = (id) => {
    setSongs((prev) => prev.filter((s) => s.id !== id));
  };

  return (
    <div className="app-root">
      <div className="app-shell">
        <header className="app-header">
          <h1 className="brand">MusicFy</h1>
          <div className="header-actions">
            <button
              className="view-toggle"
              onClick={() => setView((v) => (v === "grid" ? "table" : "grid"))}
            >
              {view === "grid" ? "Table View" : "Grid View"}
            </button>
          </div>
        </header>

        <main className="main-area">
          <section className="left-panel">
            <AudioUploader addSong={addSong} />
            <div style={{ marginTop: 12 }}>
              <AudioList
                songs={songs}
                updateSongName={updateSongName}
                view={view}
                currentIndex={currentIndex}
                setCurrentIndex={setCurrentIndex}
                removeSong={removeSong}
              />
            </div>
          </section>

          <aside className="right-panel">
            <div className="playlist-box">
              <h3>Up Next</h3>
              <div className="sidebar-list">
                {songs.length === 0 && <p className="muted">No songs uploaded</p>}
                {songs.map((s, i) => (
                  <div
                    key={s.id}
                    className={`sidebar-item ${i === currentIndex ? "playing" : ""}`}
                    onClick={() => setCurrentIndex(i)}
                  >
                    <div className="sidebar-index">{i + 1}</div>
                    <div className="sidebar-meta">
                      <div className="s-name">{s.name}</div>
                      <div className="s-size">{(s.size / 1024).toFixed(1)} KB</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </main>
      </div>

      <AudioPlayer
        songs={songs}
        currentIndex={currentIndex}
        setCurrentIndex={setCurrentIndex}
        updateSongName={updateSongName}
        removeSong={removeSong}
      />
    </div>
  );
}
