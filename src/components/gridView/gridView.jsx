import React from "react";

export default function GridView({ songs, updateSongName, setCurrentIndex, currentIndex, removeSong }) {
  return (
    <div className="grid-wrap">
      {songs.map((s, i) => (
        <div
          key={s.id}
          className={`grid-card ${i === currentIndex ? "active" : ""}`}
          onClick={() => setCurrentIndex(i)}
        >
          <div className="card-thumb">🎵</div>
          <input
            className="grid-name"
            defaultValue={s.name}
            onBlur={(e) => updateSongName(s.id, e.target.value)}
          />
          <div className="grid-meta">
            <span>{(s.size / 1024).toFixed(1)} KB</span>
            <button
              className="mini-btn"
              onClick={(ev) => {
                ev.stopPropagation();
                removeSong(s.id);
              }}
            >
              Remove
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
