import React from "react";
import TableView from "../tableView/tableView";
import GridView from "../gridView/gridView";

export default function AudioList({
  songs,
  updateSongName,
  view,
  currentIndex,
  setCurrentIndex,
  removeSong,
}) {
  if (!songs || songs.length === 0)
    return <div className="empty-hint">No audio uploaded yet — drag & drop to begin.</div>;

  return view === "table" ? (
    <TableView
      songs={songs}
      updateSongName={updateSongName}
      currentIndex={currentIndex}
      setCurrentIndex={setCurrentIndex}
      removeSong={removeSong}
    />
  ) : (
    <GridView
      songs={songs}
      updateSongName={updateSongName}
      currentIndex={currentIndex}
      setCurrentIndex={setCurrentIndex}
      removeSong={removeSong}
    />
  );
}
