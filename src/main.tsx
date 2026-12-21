import React, {useEffect, useRef, useState} from "react";
import {createRoot} from "react-dom/client";
import i18n from "i18next";
import {initReactI18next} from "react-i18next";
import english from "./english.json";
import Papa from "papaparse";
import teamCSV from "../teams.csv?raw";
import {TeamDraw,DrawControls} from "./TeamDraw";
import Board from "./Audience/Board";
import FinalBoard from "./Audience/FinalBoard";
import AwardNotice from "./Audience/AwardNotice";
import GameDisplay from "./Host/GameDisplay";
import Editor from "./Editor";
import TitleMusic from "./TitleMusic";
import {QuestionBank, SaveSet} from "./QuestionBank";
import {enableSound, playCue, stopSound} from "./sound";
import {applyAction, clockValue, key, newGame, readSession} from "./session";
import {makeGameLink, parseDeck, questionSet, readGameLink} from "./deck";
import "@fontsource/oswald/latin-400.css";
import "@fontsource/source-serif-4/latin-700.css";
import "@fontsource/source-serif-4/latin-700-italic.css";
import "./style.css";
import "./Audience/board.css";

i18n.use(initReactI18next).init({lng:"en",resources:{en:{translation:english}},interpolation:{escapeValue:false}});
const roster = Papa.parse<string[]>(teamCSV,{skipEmptyLines:true}).data.slice(1)
  .map(([set,team,...members])=>({set,team,members:members.slice(0,5),backups:members.slice(5)}));
function lineupFor(name:string) {
  return roster.filter(row=>row.set===name);
}
function teamsFor(name:string) {
  return lineupFor(name).map(row=>row.team);
}

const audience = new URLSearchParams(location.search).has("audience");
const blank = {rounds:[{question:"",multiply:1,answers:[{ans:"",pnt:0}]}],final_round:[],final_round_timers:[20,25]};
function Audience({game,now}) {
  const revision = useRef(game.score_revision), strikeID = useRef(game.strike?.id);
  const [award,setAward] = useState(null), [strike,setStrike] = useState(null);
  useEffect(()=>{
    const last = game.point_awards.at(-1);
    if (revision.current!==game.score_revision && last?.id===game.score_revision && !game.title && !game.is_final_round && game.round===last.round) setAward(last);
    else setAward(null);
    revision.current = game.score_revision;
  },[game.score_revision,game.title,game.round,game.is_final_round]);
  useEffect(()=>{
    if (!award) return;
    const id=setTimeout(()=>setAward(null),3800);
    return ()=>clearTimeout(id);
  },[award]);
  useEffect(()=>{
    const mark=game.strike;
    if (!mark) { setStrike(null); return; }
    if (mark.id===strikeID.current) return;
    strikeID.current=mark.id; setStrike(mark);
    const id=setTimeout(()=>setStrike(null),900);
    return ()=>clearTimeout(id);
  },[game.strike?.id]);
  const lineup=game.lineup ?? lineupFor(game.bankName);
  const total=game.final_round.concat(game.final_round_2).reduce((n,a)=>n+a.points,0);
  return <div className="aud-shell" onDoubleClick={()=>(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})}>
    {game.title && game.draw && lineup.length ? <TeamDraw key={game.draw.started} draw={game.draw} lineup={lineup}/> :
      game.is_final_round && !game.title ?
      <FinalBoard title="Final round" first={game.final_round} second={game.final_round_2} hideFirst={game.hide_first_round} timer={now} total={total} win={total>=200}/> :
      <Board game={game} hideTeams={lineup.length>0 && !game.rounds.some(r=>r.played)}/>}
    {award && <AwardNotice award={award} team={game.teams[award.team]}/>}
    {strike && <div key={strike.id} className="strike" role="status">
      {Array.from({length:strike.count},(_,i)=><svg key={i} viewBox="0 0 100 100" aria-label="Strike">
        <rect x="6" y="6" width="88" height="88" rx="16" fill="#271d32" stroke="#fff4dc" strokeWidth="11"/>
        <rect x="6" y="6" width="88" height="88" rx="16" fill="none" stroke="currentColor" strokeWidth="7"/>
        <path d="M28 28L72 72M72 28L28 72" stroke="currentColor" strokeWidth="15" strokeLinecap="round"/>
      </svg>)}
    </div>}
  </div>;
}
function App(){
  const [game,setGame]=useState(readSession);
  const latest=useRef(game);
  const [editor,setEditor]=useState(null), [message,say]=useState(""), [link,setLink]=useState("");
  const [now,setNow]=useState(clockValue(game.clock));
  const file=useRef(null),credential=useRef("");
  const [pending,setPending]=useState(null),[bankRevision,refreshBank]=useState(0);
  const [preferredName,preferSet]=useState(game.bankName || roster[0]?.set || "");
  const [muted,setMuted]=useState(() => localStorage.getItem(key+":mute")==="yes");
  const [soundStatus,setSoundStatus]=useState("");
  function soundError(error) { setSoundStatus(error.message || "Select Test ringer or Test buzzer to enable audio."); }
  async function previewCue(action, label) {
    try {
      if (await playCue(action)) setSoundStatus(label + " played through this laptop’s audio output.");
    } catch (error) { soundError(error); }
  }
  function play(action) {
    if (!muted) void playCue(action).catch(soundError);
  }
  useEffect(() => {
    if (audience || muted) return;
    const unlock = () => { void enableSound().catch(soundError); };
    document.addEventListener("click", unlock, {once:true});
    document.addEventListener("keydown", unlock, {once:true});
    return () => {
      document.removeEventListener("click",unlock);
      document.removeEventListener("keydown",unlock);
    };
  },[muted]);
  function display(g){latest.current=g;setGame(g);}
  function persist(g){
    if(!g.title) delete g.draw;
    localStorage.setItem(key,JSON.stringify(g));
    display(structuredClone(g));
  }
  function dispatch(event){
    const updated=applyAction(structuredClone(latest.current),event);
    if(updated) persist(updated);
    if (event.action !== "award_points" || updated) play(event.action);
  }
  function replace(deck, fromLink = false, bankName = "", loadTeams = false){
    const current = latest.current;
    const gameInProgress = !current.title || current.point_awards.length > 0 ||
      current.rounds.some(round=>round.played) || current.point_tracker.some(Boolean) || current.teams.some(team => team.points > 0);
    const replacesSavedSet = fromLink && localStorage.getItem(key) !== null &&
      JSON.stringify(deck) !== JSON.stringify(questionSet(current));
    if ((gameInProgress || replacesSavedSet) &&
        !confirm("Replace the current game and reset all scores?")) return false;
    const names = teamsFor(bankName);
    const teamNames = loadTeams ? (names.length >= 2 ? names.slice(0,2) : undefined) : current.teams.map(t=>t.name);
    persist({...newGame(deck,teamNames),bankName});
    setLink("");setEditor(null);say(loadTeams ? "" : "Questions loaded.");return true;
  }
  useEffect(()=>{
    const sync=e=>{if(e.key===key && e.newValue) display(readSession());};
    window.addEventListener("storage",sync);
    const importLink=async()=>{
      if(audience || !location.hash.startsWith("#set=")) return;
      try { replace(await readGameLink(location.hash), true); }
      catch { say("This question link could not be read. Import the JSON file instead."); }
      history.replaceState(null,"",location.pathname+location.search);
    };
    void importLink();
    window.addEventListener("hashchange",importLink);
    return ()=>{window.removeEventListener("storage",sync);window.removeEventListener("hashchange",importLink);};
  },[]);
  useEffect(()=>{
    function tick(){
      const remaining=clockValue(game.clock);setNow(remaining);
      if(!audience && game.clock.end && !remaining && latest.current.clock.end===game.clock.end)dispatch({action:"timer_complete"});
    }
    tick(); if(!game.clock.end)return;
    const id=setInterval(tick,180);return ()=>clearInterval(id);
  },[game.clock.end,game.clock.left,muted]);
  if(audience) return <Audience game={game} now={now}/>;
  const saveDialog=pending && <SaveSet deck={pending.deck} initialName={pending.name} credential={credential}
    onClose={()=>setPending(null)} onSaved={name=>{
      if(!editor) persist({...latest.current,bankName:name});
      setPending(null); preferSet(name); refreshBank(n=>n+1);
      if(editor) setEditor(null);
      say("Saved “"+name+"” to the question bank. Select it to play.");
    }}/>;
  if(editor) return <><Editor initial={editor.deck} onSave={deck=>replace(deck,false,editor.name)}
    onPublish={deck=>setPending({deck,name:editor.name})} onCancel={()=>setEditor(null)}/>{saveDialog}</>;
  function openBoard(){
    const win=window.open("?audience&v="+Date.now(),"family-game-audience","popup,width=540,height=860");
    if(win)win.focus();else say("Allow pop-ups for this site, then open the audience board.");
  }
  async function copyLink(){
    try {
      const url=await makeGameLink(latest.current);setLink(url);
      try {await navigator.clipboard.writeText(url);say("Game link copied. Open it on the other laptop.");}
      catch {say("Select and copy the game link below.");}
    }catch {say("Use Export questions to move this set to another laptop.");}
  }
  function download(){
    const blob=new Blob([JSON.stringify(questionSet(game),null,2)],{type:"application/json"});
    const url=URL.createObjectURL(blob);const a=document.createElement("a");
    a.href=url;a.download="family-game-questions.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
  }
  function updateTeam(i,field,value){
    const fresh=structuredClone(latest.current);fresh.teams[i][field]=value;persist(fresh);
  }
  return <main className="desk">
    <header className="desk-head"><div><span className="wordmark">Friendly Feud</span><h1>Game controls</h1></div>
    <button className="launch" id="openGameWindowButton" onClick={openBoard}>Open audience board <span aria-hidden="true">↗</span></button></header>
    {saveDialog}
    <QuestionBank preferredName={preferredName} changed={bankRevision} onPlay={(deck,name)=>replace(deck,false,name,true)}
      onSave={()=>setPending({deck:questionSet(game),name:game.bankName || ""})}/>
    {game.bankName && <p className="now-playing" role="status"><strong>Playing {game.bankName}</strong> · {game.teams[0].name} vs {game.teams[1].name} · {game.rounds.length} rounds</p>}
    <details className="setup"><summary>Manage questions</summary><div className="tools">
      <button onClick={()=>setEditor({deck:questionSet(game),name:game.bankName || ""})}>Edit questions</button><button onClick={()=>setEditor({deck:blank,name:""})}>New set</button>
      <button onClick={()=>file.current.click()}>Import questions</button>
      <input hidden ref={file} type="file" id="gamePickerFileUpload" accept=".json,application/json" onChange={async e=>{
        const item=e.target.files[0];e.target.value="";if(!item)return;
        try{replace(parseDeck(JSON.parse(await item.text())));}catch(err){say("Could not load questions. "+err.message);}
      }}/>
      <button onClick={download}>Export questions</button><button onClick={copyLink}>Copy game link</button>
    </div>
    {link && <input className="share" aria-label="Game link with questions" readOnly value={link} onFocus={e=>e.target.select()}/>}</details>
    {message && <p className="feedback" role="status">{message}</p>}
    <div className="audio-row">
    <TitleMusic onTitle={game.title}/>
    <section className="sound-tools" aria-label="Sound controls">
      <strong>Game sounds</strong>
      <button type="button" aria-pressed={!muted} onClick={()=>{
        localStorage.setItem(key+":mute",muted?"no":"yes");
        setMuted(!muted);setSoundStatus("");
        if (muted) void playCue("reveal").catch(soundError);
        else stopSound();
      }}>{muted ? "Off" : "On"}</button>
      <button type="button" onClick={()=>previewCue("reveal","Ringer")}>Test ringer</button>
      <button type="button" onClick={()=>previewCue("mistake","Buzzer")}>Test buzzer</button>
      <span role="status">{soundStatus}</span>
    </section>
    </div>
    {lineupFor(game.bankName).length>0 &&
      <DrawControls title={game.title} draw={game.draw} lineup={game.lineup ?? lineupFor(game.bankName)}
        swap={(lineup,draw)=>persist({...latest.current,lineup,draw})}
        start={draw=>persist({...latest.current,draw})}/>}
    <div className="teams">{game.teams.map((team,i)=><section key={i}><label>Team {i+1}<input aria-label={"Team "+(i+1)+" name"} value={team.name} onChange={e=>updateTeam(i,"name",e.target.value)}/></label>
      <label>Score<input aria-label={"Team "+(i+1)+" score"} type="number" min="0" value={team.points} onChange={e=>updateTeam(i,"points",Math.max(0, Number(e.target.value)||0))}/></label>
      {teamsFor(game.bankName).length > 0 && <div className="team-options">
        {teamsFor(game.bankName).map(name=><button type="button" key={name}
          aria-label={`Team ${i+1}: ${name}`} aria-pressed={team.name===name}
          disabled={game.teams[1-i].name===name} onClick={()=>updateTeam(i,"name",name)}>{name}</button>)}
      </div>}
    </section>)}</div>
    <section className="play"><GameDisplay game={game} send={dispatch}
      setGame={update=>{if(typeof update==="function")update(latest.current);}}
      timerStarted={Boolean(game.clock.end)} timerCompleted={game.clock.completed}/></section>
    <footer><button onClick={()=>replace(questionSet(game),false,game.bankName)}>Restart this game</button></footer>
  </main>;
}
document.title=audience?"Friendly Feud · Audience":"Friendly Feud · Controls";
createRoot(document.getElementById("root")).render(<App/>);
