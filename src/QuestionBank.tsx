import {useEffect,useRef,useState} from "react";
import {bankPage,loadBank,saveBank,tokenPage} from "./bank";

export function QuestionBank({onPlay,onSave,changed,preferredName}) {
  const [sets,setSets]=useState(new Map()),[selected,select]=useState("");
  const [error,setError]=useState(""),[reading,setReading]=useState(true);
  const [revision,refresh]=useState(0);
  useEffect(()=>{
    let active=true;setReading(true);setError("");
    loadBank().then(({sets})=>{
      if (!active) return;
      setSets(sets);select(previous=>sets.has(preferredName)?preferredName:sets.has(previous)?previous:sets.keys().next().value||"");
    }).catch(()=>{if(active)setError("Could not read the question bank. Check the connection and select Refresh.");})
      .finally(()=>{if(active)setReading(false);});
    return ()=>{active=false;};
  },[revision,changed,preferredName]);
  return <section className="library"><h2>Saved question sets</h2>
    <div className="tools">
      <select aria-label="Saved question sets" value={selected} onChange={e=>select(e.target.value)}>
        {!sets.size && <option value="">{reading?"Loading sets…":"No sets loaded"}</option>}
        {[...sets.keys()].map(name=><option key={name}>{name}</option>)}
      </select>
      <button className="pick" disabled={!sets.has(selected)} onClick={()=>onPlay(sets.get(selected),selected)}>Play set</button>
      <button disabled={reading} onClick={()=>refresh(n=>n+1)}>Refresh</button>
      <button onClick={onSave}>Save current set to bank</button>
      <a href={bankPage} target="_blank" rel="noreferrer">View CSV ↗</a>
    </div>
    {error && <p role="alert">{error}</p>}
  </section>;
}

export function SaveSet({deck,initialName,onClose,onSaved,credential}) {
  const dialog=useRef(null),busy=useRef(false);
  const [name,setName]=useState(initialName||""), [token,setToken]=useState(credential.current);
  const [error,setError]=useState(""), [saving,setSaving]=useState(false);
  useEffect(()=>{dialog.current.showModal();},[]);
  async function save(event) {
    event.preventDefault();if(busy.current)return;
    const title=name.trim(), auth=token.trim();
    if(!title || !auth){setError("Enter a set name and a GitHub token.");return;}
    busy.current=true;setSaving(true);setError("");
    try {
      const bank=await loadBank(auth), previous=bank.sets.get(title);
      if(previous && JSON.stringify(previous)!==JSON.stringify(deck) &&
          !confirm('Replace the saved set “'+title+'” on GitHub?'))return;
      if(!previous || JSON.stringify(previous)!==JSON.stringify(deck))
        await saveBank(bank,title,deck,auth);
      credential.current=auth;
      onSaved(title);
    } catch(err){setError(err.message || "Could not save this set to GitHub.");}
    finally{busy.current=false;setSaving(false);}
  }
  return <dialog className="save-set" ref={dialog} aria-labelledby="save-heading"
    onCancel={e=>{e.preventDefault();if(!busy.current)onClose();}}>
    <form onSubmit={save}>
      <h2 id="save-heading">Save set to GitHub</h2>
      <p>These questions and answers will be visible in the public question bank.</p>
      <label>Set name<input required autoFocus maxLength={100} value={name} onChange={e=>setName(e.target.value)}/></label>
      <label>GitHub token<input type="password" required autoComplete="off" spellCheck={false} value={token} onChange={e=>setToken(e.target.value)}/></label>
      <p>Use a fine-grained token for <strong>family-game-board</strong> with <strong>Contents: Read and write</strong>. This tab keeps it in memory until you close or reload the page. <a href={tokenPage} target="_blank" rel="noreferrer">Create token ↗</a></p>
      {error && <p role="alert">{error}</p>}
      <div className="tools"><button disabled={saving} type="submit">{saving?"Saving…":"Save to GitHub"}</button>
      <button disabled={saving} type="button" onClick={onClose}>Cancel</button></div>
    </form>
  </dialog>;
}
