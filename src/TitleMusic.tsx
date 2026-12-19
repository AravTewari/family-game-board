import {useEffect, useRef, useState} from "react";

export default function TitleMusic({onTitle}: {onTitle: boolean}) {
  const audio = useRef<HTMLAudioElement>(null);
  const [file, setFile] = useState<File>();
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!file) return;
    const player = audio.current!;
    const url = URL.createObjectURL(file);
    player.src = url;
    return () => {
      player.pause();
      player.removeAttribute("src");
      player.load();
      URL.revokeObjectURL(url);
    };
  }, [file]);

  useEffect(() => {
    if (!onTitle) audio.current?.pause();
  }, [onTitle]);

  async function toggle() {
    const player = audio.current!;
    if (!player.paused) return player.pause();
    setError("");
    try {
      await player.play();
    } catch (err) {
      if (err.name !== "AbortError") setError("Cannot play this file. Choose another audio file.");
    }
  }

  return <section className="sound-tools" aria-label="Title music">
    <strong>Title music</strong>
    <input type="file" aria-label="Choose title music" accept="audio/*" onChange={event => {
      const next = event.target.files?.[0];
      if (next) { setError(""); setFile(next); }
    }}/>
    <audio ref={audio} loop onPlaying={()=>setPlaying(true)} onPause={()=>setPlaying(false)}
      onError={()=>setError("Cannot play this file. Choose another audio file.")}/>
    <button type="button" disabled={!file || !onTitle} onClick={toggle}>
      {playing ? "Pause music" : "Play music"}
    </button>
    <span role="status">{error || (!onTitle && "Select Title Card to play music.")}</span>
  </section>;
}
