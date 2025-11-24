import React, { useRef, useState } from "react";

export default function AudioUploader({ addSong }) {
  const inputRef = useRef();
  const [dragActive, setDragActive] = useState(false);

  const validateAudio = (file) => {
    // Accept audio mime types and common extensions fallback
    if (!file) return false;
    if (file.type && file.type.startsWith("audio/")) return true;
    const ext = file.name.split(".").pop().toLowerCase();
    return ["mp3", "wav", "ogg", "m4a", "aac"].includes(ext);
  };

  const handleFiles = (files) => {
    const arr = Array.from(files);
    if (arr.length === 0) return;
    arr.forEach((f) => {
      if (validateAudio(f)) addSong(f);
      else alert(`Only audio files allowed. "${f.name}" rejected.`);
    });
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    handleFiles(e.dataTransfer.files);
  };

  return (
    <div
      className={`uploader ${dragActive ? "drop-active" : ""}`}
      onDragOver={(e) => {
        e.preventDefault();
        setDragActive(true);
      }}
      onDragLeave={() => setDragActive(false)}
      onDrop={onDrop}
      onClick={() => inputRef.current.click()}
    >
      <div className="u-inner">
        <div className="u-illustration">🎧</div>
        <h3>Drop audio here or click to upload</h3>
        <p className="muted">MP3 / WAV / OGG / M4A — audio files only</p>
        <input
          ref={inputRef}
          type="file"
          accept="audio/*"
          multiple
          style={{ display: "none" }}
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>
    </div>
  );
}
