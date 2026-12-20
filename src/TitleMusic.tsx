import {useEffect, useRef, useState} from "react";

const volumeKey = "friendly-feud:theme-volume";

export default function TitleMusic({onTitle}: {onTitle: boolean}) {
  const audio = useRef<HTMLAudioElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const [volume, setVolume] = useState(()=>Number(localStorage.getItem(volumeKey) ?? 100));
  useEffect(()=>{
    audio.current!.volume = volume / 100;
    localStorage.setItem(volumeKey, String(volume));
  }, [volume]);
  const [file, setFile] = useState<File>();
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const player = audio.current!;
    const url = file ? URL.createObjectURL(file) : import.meta.env.BASE_URL + "title-theme.mp3";
    player.src = url;
    return () => {
      player.pause();
      player.removeAttribute("src");
      player.load();
      if (file) URL.revokeObjectURL(url);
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
    <button type="button" onClick={()=>picker.current?.click()}>Change music</button>
    <input hidden ref={picker} type="file" aria-label="Choose title music" accept="audio/*" onChange={event => {
      const next = event.target.files?.[0];
      if (next) { setError(""); setFile(next); }
    }}/>
    <audio ref={audio} preload="metadata" loop onPlaying={()=>setPlaying(true)} onPause={()=>setPlaying(false)}
      onError={()=>setError("Cannot play this file. Choose another audio file.")}/>
    <button type="button" title={onTitle ? undefined : "Select Title Card to play music"} disabled={!onTitle} onClick={toggle}>
      {playing ? "Pause music" : "Play music"}
    </button>
    <label className="volume">Volume
      <input type="range" aria-label="Theme music volume" min="0" max="100" value={volume}
        aria-valuetext={volume+"%"} onChange={e=>setVolume(e.target.valueAsNumber)}/>
      <span>{volume}%</span>
    </label>
    {error && <span role="alert">{error}</span>}
  </section>;
}
