import React, { useEffect, useRef, useState } from "react";

export default function AudioPlayer({ songs, currentIndex, setCurrentIndex }) {
  const audioRef = useRef(null);
  const canvasRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  // Create Once
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const sourceNodeRef = useRef(null);

  /* ----------------------------------------------------
       Ensure AudioContext is ACTIVE (Chrome requirement)
  ------------------------------------------------------*/
  const resumeAudioContext = async () => {
    if (audioCtxRef.current && audioCtxRef.current.state === "suspended") {
      await audioCtxRef.current.resume();
    }
  };

  /* -------------------------------
      Load & Auto-Play New Song
  --------------------------------*/
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.src = songs[currentIndex]?.fileURL || "";
    audio.load();

    if (songs.length > 0) {
      resumeAudioContext().then(() => {
        audio
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      });
    } else {
      setIsPlaying(false);
    }
  }, [currentIndex, songs]);

  /* -------------------------------
      Sync UI play/pause
  --------------------------------*/
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      resumeAudioContext().then(() => audio.play().catch(() => {}));
    } else {
      audio.pause();
    }
  }, [isPlaying]);

  /* -------------------------------
      Time Update + Autoplay Next
  --------------------------------*/
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => {
      if (!audio.duration) return;
      setProgress((audio.currentTime / audio.duration) * 100);
    };

    const loaded = () => setDuration(audio.duration || 0);

    const ended = () => {
      if (songs.length === 0) return;
      setCurrentIndex((prev) => (prev + 1) % songs.length);
    };

    audio.addEventListener("timeupdate", updateTime);
    audio.addEventListener("loadedmetadata", loaded);
    audio.addEventListener("ended", ended);

    return () => {
      audio.removeEventListener("timeupdate", updateTime);
      audio.removeEventListener("loadedmetadata", loaded);
      audio.removeEventListener("ended", ended);
    };
  }, [songs, setCurrentIndex]);

  /* -------------------------------
      VISUALIZER (Full Fixed)
  --------------------------------*/
  useEffect(() => {
    if (!songs || songs.length === 0) return;

    const audio = audioRef.current;
    const canvas = canvasRef.current;
    if (!audio || !canvas) return;

    const ctx = canvas.getContext("2d");

    // Create AudioContext once
    if (!audioCtxRef.current) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      audioCtxRef.current = new AudioContextClass();
    }
    const audioCtx = audioCtxRef.current;

    // Create Analyser once
    if (!analyserRef.current) {
      analyserRef.current = audioCtx.createAnalyser();
      analyserRef.current.fftSize = 128;
    }
    const analyser = analyserRef.current;

    // Create MediaElementSource once (IMPORTANT FIX)
    if (!sourceNodeRef.current) {
      sourceNodeRef.current = audioCtx.createMediaElementSource(audio);
      sourceNodeRef.current.connect(analyser);
      analyser.connect(audioCtx.destination);
    }

    let rafId;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      rafId = requestAnimationFrame(draw);

      analyser.getByteFrequencyData(dataArray);

      const w = canvas.width;
      const h = canvas.height;

      ctx.clearRect(0, 0, w, h);

      const barWidth = (w / bufferLength) * 1.2;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 255;
        const barHeight = v * h * 0.9;

        ctx.fillStyle = `hsl(${i * 4}, 90%, 60%)`;
        ctx.fillRect(x, h - barHeight, barWidth, barHeight);

        x += barWidth + 1;
      }
    };

    draw();

    return () => cancelAnimationFrame(rafId);
  }, [currentIndex, songs]);

  /* -------------------------------
      CONTROLS
  --------------------------------*/
  const togglePlay = async (ev) => {
    ev?.stopPropagation();
    await resumeAudioContext();

    const audio = audioRef.current;
    if (!audio) return;

    if (!isPlaying) {
      await audio.play();
      setIsPlaying(true);
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const playPrev = () => {
    if (songs.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + songs.length) % songs.length);
    setIsPlaying(true);
  };

  const playNext = () => {
    if (songs.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % songs.length);
    setIsPlaying(true);
  };

  const onSeek = (e) => {
    const audio = audioRef.current;
    if (!audio || !audio.duration) return;

    const pct = Number(e.target.value);
    audio.currentTime = (pct / 100) * audio.duration;
    setProgress(pct);
  };

  const currentSong = songs[currentIndex];

  return (
    <>
      <div className="player-floating">
        
        {/* LEFT SECTION */}
        <div className="player-left">
          <div className="art-thumb">🎶</div>
          <div className="meta">
            <div className="title">{currentSong?.name || "No Song"}</div>
            <div className="sub muted">
              {currentSong ? `${(currentSong.size / 1024).toFixed(1)} KB` : "—"}
            </div>
          </div>
        </div>

        {/* CENTER SECTION */}
        <div className="player-center">
          <canvas ref={canvasRef} className="visualizer-canvas" />

          <div className="controls-row">
            <button className="circle-btn" onClick={playPrev}>⏮</button>
            <button className="circle-btn play-btn" onClick={togglePlay}>
              {isPlaying ? "⏸" : "▶"}
            </button>
            <button className="circle-btn" onClick={playNext}>⏭</button>
          </div>

          <input
            type="range"
            min="0"
            max="100"
            value={progress}
            onChange={onSeek}
            className="seek"
          />
        </div>

        {/* RIGHT SECTION */}
        <div className="player-right">
          <span className="muted">Queue: {songs.length}</span>
        </div>
      </div>

      <audio ref={audioRef} style={{ display: "none" }} />
    </>
  );
}
