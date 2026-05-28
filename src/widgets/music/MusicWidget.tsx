import { useEffect, useMemo, useRef, useState } from "react";
import { createId, useDataState } from "../../store/dataState";
import { getYoutubeVideoId, loadYoutubeApi } from "./youtube";

const playerContainerId = "music-youtube-player";

export function MusicWidget() {
  const queue = useDataState((state) => state.musicQueue);
  const currentTrackId = useDataState((state) => state.currentTrackId);
  const addTrack = useDataState((state) => state.addTrack);
  const removeTrack = useDataState((state) => state.removeTrack);
  const moveTrack = useDataState((state) => state.moveTrack);
  const setCurrentTrack = useDataState((state) => state.setCurrentTrack);
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [volume, setVolume] = useState(60);
  const [error, setError] = useState("");
  const playerRef = useRef<YT.Player | null>(null);

  const currentIndex = useMemo(
    () => queue.findIndex((track) => track.id === currentTrackId),
    [queue, currentTrackId],
  );
  const currentTrack = currentIndex >= 0 ? queue[currentIndex] : null;

  useEffect(() => {
    let destroyed = false;

    void loadYoutubeApi().then(() => {
      if (destroyed || !window.YT) {
        return;
      }
      playerRef.current = new window.YT.Player(playerContainerId, {
        width: "100%",
        height: "190",
        videoId: currentTrack?.videoId ?? undefined,
        playerVars: {
          controls: 1,
          rel: 0,
        },
        events: {
          onStateChange: (event: YT.OnStateChangeEvent) => {
            const state = useDataState.getState();
            const nowIndex = state.musicQueue.findIndex(
              (track) => track.id === state.currentTrackId,
            );
            if (event.data === window.YT?.PlayerState.ENDED && nowIndex >= 0) {
              const next = state.musicQueue[nowIndex + 1];
              if (next) {
                setCurrentTrack(next.id);
              }
            }
          },
        },
      });
      playerRef.current.setVolume(volume);
    });

    return () => {
      destroyed = true;
      playerRef.current?.destroy();
      playerRef.current = null;
    };
  }, [setCurrentTrack]);

  useEffect(() => {
    if (playerRef.current) {
      playerRef.current.setVolume(volume);
    }
  }, [volume]);

  useEffect(() => {
    if (!window.YT) {
      return;
    }
    const playerNode = playerRef.current;
    if (!playerNode || !currentTrack) {
      return;
    }
    playerNode.loadVideoById(currentTrack.videoId);
  }, [currentTrack]);

  function withPlayer(action: (player: YT.Player) => void) {
    if (playerRef.current) {
      action(playerRef.current);
    }
  }

  function addToQueue() {
    const videoId = getYoutubeVideoId(url);
    if (!videoId) {
      setError("Paste valid YouTube URL or video ID.");
      return;
    }
    setError("");
    addTrack({
      id: createId("track"),
      title: title.trim() || `Track ${queue.length + 1}`,
      videoId,
      url,
    });
    setUrl("");
    setTitle("");
  }

  return (
    <div className="widgetRoot">
      <div id={playerContainerId} className="playerContainer" />

      <div className="toolbarRow">
        <button onClick={() => withPlayer((player) => player.playVideo())}>Play</button>
        <button onClick={() => withPlayer((player) => player.pauseVideo())}>Pause</button>
        <button
          onClick={() => {
            const next = queue[currentIndex + 1];
            if (next) {
              setCurrentTrack(next.id);
            }
          }}
        >
          Next
        </button>
        <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
          Vol
          <input
            type="range"
            min={0}
            max={100}
            value={volume}
            onChange={(event) => {
              const value = Number(event.target.value);
              setVolume(value);
              withPlayer((player) => player.setVolume(value));
            }}
          />
        </label>
      </div>

      <div className="fieldGrid">
        <input
          placeholder="YouTube URL"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
        />
        <input
          placeholder="Title (optional)"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
        <button onClick={addToQueue}>Add to queue</button>
        {error ? <div style={{ color: "#ff8b8b" }}>{error}</div> : null}
      </div>

      <div className="listPanel">
        {queue.map((track, index) => (
          <div
            key={track.id}
            className={`listItem ${track.id === currentTrackId ? "active" : ""}`}
            style={{ display: "flex", alignItems: "center", gap: 6 }}
          >
            <button onClick={() => setCurrentTrack(track.id)}>{index + 1}</button>
            <span style={{ flex: 1, textAlign: "left" }}>{track.title}</span>
            <button onClick={() => moveTrack(track.id, "up")}>↑</button>
            <button onClick={() => moveTrack(track.id, "down")}>↓</button>
            <button onClick={() => removeTrack(track.id)}>x</button>
          </div>
        ))}
      </div>
    </div>
  );
}
