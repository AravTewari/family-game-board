import {useEffect, useState} from "react";
import "./draw.css";

export type Draw = {phase:"members"|"names", started:number, slot?:number};
export type Lineup = {team:string, members:string[], backups:string[]}[];

function stopTime(names:boolean, index:number) {
  return names ? 1700 + index * 640 : 1600 + index * 320;
}

const replacementMs = 3000;

function useSpin(draw:Draw | undefined, count:number) {
  const end = draw ? draw.started + (draw.slot===undefined ? stopTime(draw.phase==="names",count-1) : replacementMs) : 0;
  const [, refresh] = useState(0);
  useEffect(()=>{
    if(end <= Date.now()) return;
    const timer = window.setTimeout(()=>refresh(end),end-Date.now()+30);
    return ()=>clearTimeout(timer);
  },[end]);
  return end > Date.now();
}

export function DrawControls({draw, start, lineup, title, swap}:{title:boolean, swap:(lineup:Lineup,draw?:Draw)=>void, draw?:Draw, start:(draw:Draw)=>void, lineup:Lineup}) {
  const spinning = useSpin(draw,draw?.phase==="names" ? lineup.length : lineup.flatMap(t=>t.members).length);
  const [team,setTeam]=useState(0);
  const [out,setOut]=useState(0);
  const [incoming,setIncoming]=useState(0);
  const selected=lineup[team];
  function replace() {
    const updated=structuredClone(lineup);
    const {members,backups}=updated[team];
    [members[out],backups[incoming]]=[backups[incoming],members[out]];
    swap(updated,draw && {phase:draw.phase,started:Date.now(),slot:out*lineup.length+team});
  }
  return <>
    {title && <section className="draw-controls tools">
    <strong>Team draw</strong>
    <button disabled={spinning} onClick={()=>start({phase:"members",started:Date.now()})}>Spin members</button>
    <button disabled={spinning || draw?.phase!=="members"} onClick={()=>start({phase:"names",started:Date.now()})}>Spin team names</button>
    <span role="status">{spinning ? "Spinning…" : draw?.phase==="names" ? "Teams ready" : draw ? "Members ready" : `${lineup.length} teams · ${lineup[0].members.length} per team`}</span>
    </section>}
    <details className="substitutes">
      <summary>Replace a player</summary>
      <div className="tools">
        <label>Team<select value={team} onChange={e=>{setTeam(+e.target.value);setOut(0);setIncoming(0)}}>
          {lineup.map((t,i)=><option key={t.team} value={i}>{t.team}</option>)}
        </select></label>
        <label>Player out<select value={out} onChange={e=>setOut(+e.target.value)}>
          {selected.members.map((name,i)=><option key={name} value={i}>{name}</option>)}
        </select></label>
        <label>Backup in<select value={incoming} onChange={e=>setIncoming(+e.target.value)}>
          {selected.backups.map((name,i)=><option key={name} value={i}>{name}</option>)}
        </select></label>
        <button disabled={spinning} onClick={replace}>{draw?"Replace & spin":"Replace player"}</button>
      </div>
      <p aria-live="polite">{selected.team} · {selected.members.join(" · ")}</p>
    </details>
  </>;
}

function Reel({value,pool,position,until}:{value:string,pool:string[],position:number,until:number}) {
  const [tick,setTick]=useState(()=>Date.now());
  useEffect(()=>{
    if (until <= Date.now()) { setTick(Date.now()); return; }
    const timer=window.setInterval(()=>{
      const now=Date.now();
      setTick(now);
      if(now>=until) clearInterval(timer);
    },105);
    return ()=>clearInterval(timer);
  },[until]);
  const moving=tick<until;
  const index=(Math.floor(tick/105)*7+position*11)%pool.length;
  return <div className={moving?"reel rolling":"reel landed"} data-static={until===0 || undefined}>
    <span key={moving?tick:"done"} aria-hidden={moving}>{moving ? pool[index] : value}</span>
  </div>;
}

export function TeamDraw({draw,lineup}:{draw:Draw,lineup:Lineup}) {
  const names=draw.phase==="names";
  // These extra names appear only while the reels move.
  const members = [
    ...lineup.flatMap(team=>team.members),
    "Om", "Ananya Rao", "Jay", "Rohan Mehta", "Diya", "Krish", "Sai",
    "Aarav Singh", "Ruhi", "Dev", "Nandini Shah", "Mira", "Avi", "Riya Kapoor",
    "Ira", "Siddharth", "Veer", "Asha Patel", "Raj", "Ishaan Das", "Zoya"
  ];
  const teamNames = [
    ...lineup.map(t=>t.team),
    "Chai", "Gulab Jamun", "Peda", "Rasmalai", "Barfi", "Kaju Katli", "Lassi",
    "Malai Kofta", "Puri", "Ladoo", "Mango Lassi", "Kheer", "Dosa", "Chaat",
    "Rabri", "Pani Puri", "Idli", "Kalakand", "Halwa", "Mysore Pak", "Ghee"
  ];
  return <main className="aud-page draw">
    <h1>Meet the teams</h1>
    <div className="draw-grid">
      {lineup.map(({team,members:players},i)=><section key={team}>
        <h2>{names ? <Reel value={team} pool={teamNames} position={i} until={draw.slot===undefined ? draw.started+stopTime(true,i) : 0}/> : "Team "+(i+1)}</h2>
        {players.map((player,j)=>{
          const position=j*lineup.length+i;
          return <Reel key={j} position={position} value={player} pool={members}
            until={draw.slot!==undefined ? (draw.slot===position ? draw.started+replacementMs : 0)
              : names ? 0 : draw.started+stopTime(false,position)}/>;
        })}
      </section>)}
    </div>
  </main>;
}
