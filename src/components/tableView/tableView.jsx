import React from "react";

export default function TableView({ songs, updateSongName, setCurrentIndex, currentIndex, removeSong }) {
  return (
    <div className="table-wrap">
      <table className="song-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Song</th>
            <th>Size</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {songs.map((s, i) => (
            <tr
              key={s.id}
              className={`row-item ${i === currentIndex ? "active" : ""}`}
              onClick={() => setCurrentIndex(i)}
            >
              <td>{i + 1}</td>
              <td>
                <input
                  className="name-edit"
                  defaultValue={s.name}
                  onBlur={(e) => updateSongName(s.id, e.target.value)}
                />
              </td>
              <td>{(s.size / 1024).toFixed(1)} KB</td>
              <td>
                <button className="mini-btn" onClick={(ev) => { ev.stopPropagation(); removeSong(s.id); }}>
                  Remove
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
