import Papa from "papaparse";
import {parseDeck} from "./deck.js";

const repo = "AravTewari/family-game-board";
const path = "question-bank.csv";
const endpoint = "https://api.github.com/repos/" + repo + "/contents/" + path;
export const bankPage = "https://github.com/" + repo + "/blob/main/" + path;
export const tokenPage = "https://github.com/settings/personal-access-tokens/new?name=Family+Game+Board&target_name=AravTewari&contents=write";
const fields = ["set","stage","round","question","multiplier","answer","points","timer_1","timer_2"];
function integer(value, min, fallback) {
  if (value === "" && fallback !== undefined) return fallback;
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(Number(value)) || Number(value)<min)
    throw Error("Check the numbers in the question bank.");
  return Number(value);
}
export function readCSV(text) {
  const {data,meta,errors} = Papa.parse(text, {header:true, skipEmptyLines:"greedy",transformHeader:s=>s.trim()});
  if (errors.length || fields.some(f=>!meta.fields?.includes(f))) throw Error("Check the column names and rows in question-bank.csv.");
  const groups = new Map();
  for (const row of data) {
    const name = row.set.trim(), stage = row.stage.trim().toLowerCase();
    if (!name || !["round","final"].includes(stage)) throw Error("Each row needs a set name and a round or final stage.");
    const num = integer(row.round,1), multiply = integer(row.multiplier,1,1);
    if (!groups.has(name)) groups.set(name, {round:new Map(),final:new Map(),timers:[20,25]});
    const group = groups.get(name);
    if (row.timer_1) group.timers[0]=integer(row.timer_1,0);
    if (row.timer_2) group.timers[1]=integer(row.timer_2,0);
    const questions=group[stage], prompt=row.question.trim();
    if (!questions.has(num)) questions.set(num,{question:prompt,multiply,answers:[]});
    const question=questions.get(num);
    if(question.question!==prompt || question.multiply!==multiply) throw Error("The rows for one round must use the same question and multiplier.");
    if(stage==="final" && !row.answer && !row.points) continue;
    const points=integer(row.points,0);
    question.answers.push(stage==="round"?{ans:row.answer,pnt:points}:[row.answer,points]);
  }
  const sorted=questions=>[...questions].sort(([a],[b])=>a-b).map(([,q])=>q);
  return new Map([...groups].map(([name,g])=>[name,parseDeck({rounds:sorted(g.round),final_round:sorted(g.final),final_round_timers:g.timers})]));
}
export function writeCSV(sets) {
  const data=[];
  for (const [name,deck] of sets) {
    for (const [stage,questions] of [["round",deck.rounds],["final",deck.final_round]]) {
      questions.forEach((q,i)=>{
        const answers=stage==="round"?q.answers.map(a=>[a.ans,a.pnt]):q.answers;
        for (const [answer,points] of answers.length?answers:[["",""]]) {
          data.push([name,stage,i+1,q.question,q.multiply??1,answer,points,...deck.final_round_timers]);
        }
      });
    }
  }
  return Papa.unparse({fields,data},{newline:"\n"})+"\n";
}
function headers(token) {
  return token ? {Authorization:"Bearer "+token,Accept:"application/vnd.github+json"} : {Accept:"application/vnd.github+json"};
}
async function githubError(response) {
  if (response.status===409 || response.status===422) throw Error("The bank changed while you were saving. Review the latest sets and try again.");
  if ([401,403,404].includes(response.status)) throw Error("Check that the GitHub token grants Contents read and write access to family-game-board.");
  throw Error("GitHub could not save the question bank. Try again.");
}
export async function loadBank(token) {
  // A fresh URL also bypasses shared HTTP caches after a CSV commit.
  const version=Date.now();
  const response=await fetch(endpoint+"?ref=main&v="+version,{headers:headers(token),cache:"no-store"});
  if (response.ok) {
    const file=await response.json();
    if(file.encoding==="base64") {
      const bytes=Uint8Array.from(atob(file.content),c=>c.charCodeAt(0));
      return {sha:file.sha,sets:readCSV(new TextDecoder().decode(bytes))};
    }
    if(token) throw Error("This bank is too large for the in-game editor. Edit the CSV on GitHub.");
  } else if(token) await githubError(response);
  // The raw file also works when a venue shares an anonymous GitHub API rate limit.
  const raw=await fetch("https://raw.githubusercontent.com/"+repo+"/main/"+path+"?v="+version,{cache:"no-store"});
  if(!raw.ok) throw Error("Could not load the question bank from GitHub.");
  return {sets:readCSV(await raw.text())};
}
export async function saveBank(bank,name,deck,token) {
  const sets=new Map(bank.sets).set(name,parseDeck(deck));
  const raw=new TextEncoder().encode(writeCSV(sets));
  const content=btoa(Array.from(raw,b=>String.fromCharCode(b)).join(""));
  const r=await fetch(endpoint,{method:"PUT",headers:{...headers(token),"Content-Type":"application/json"},
    body:JSON.stringify({message:"Save question set: "+name,branch:"main",sha:bank.sha,content})});
  if(!r.ok) await githubError(r);
  return sets;
}
