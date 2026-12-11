// Keep question files independent of scores, revealed answers and laptop settings.
const list = (items, label) => {
  if (!Array.isArray(items) || !items.length) throw Error("Add at least one " + label + ".");
  return items;
};
function label(text, field) {
  if (typeof text !== "string" || !text.trim()) throw Error("Enter text for " + field + ".");
  return text.trim();
}
function number(value, minimum, field) {
  if (!Number.isSafeInteger(value) || value < minimum) throw Error("Enter a whole number of " + minimum + " or more for " + field + ".");
  return value;
}
export function parseDeck(raw) {
  const rounds = list(raw?.rounds, "round").map((round, i) => ({
    question: label(round.question, "round " + (i + 1)),
    multiply: number(round.multiply ?? 1, 1, "the round multiplier"),
    answers: list(round.answers, "answer in round " + (i + 1)).map(a => ({
      ans: label(a.ans, "each answer"), pnt: number(a.pnt, 0, "answer points")
    }))
  }));
  const finals = raw.final_round ?? [];
  if (!Array.isArray(finals)) throw Error("Check the final round in this file.");
  const final_round = finals.map(q => ({
    question: label(q.question, "the final question"),
    answers: (q.answers ?? []).map(a => [label(a[0], "each final answer"), number(a[1], 0, "final points")])
  }));
  const times = raw.final_round_timers ?? [20,25];
  return {rounds, final_round, final_round_timers:[number(times[0],0,"the first timer"),number(times[1],0,"the second timer")]};
}
export const sample = parseDeck({rounds:[
  {question:"What might roll away when you unpack for a picnic?", answers:[
    {ans:"An orange",pnt:32},{ans:"A ball",pnt:24},{ans:"A water bottle",pnt:18},
    {ans:"An apple",pnt:12},{ans:"A grape",pnt:9},{ans:"A roll of napkins",pnt:5}]},
  {question:"What would you put on a homemade victory crown?",multiply:2, answers:[
    {ans:"Paper stars",pnt:36},{ans:"Glitter",pnt:27},{ans:"Flowers",pnt:18},
    {ans:"Stickers",pnt:12},{ans:"Ribbon",pnt:7}]}
]});
export function questionSet(game) { return parseDeck(game); }
export async function makeGameLink(game) {
  const json = JSON.stringify(questionSet(game));
  const stream = new Blob([json]).stream().pipeThrough(new CompressionStream("gzip"));
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  const data = btoa(Array.from(bytes, b => String.fromCharCode(b)).join("")).replaceAll("+","-").replaceAll("/","_").replace(/=+$/,"");
  const url = new URL(location.href);
  url.search = ""; url.hash = "set=" + data;
  return url.href;
}
export async function readGameLink(hash) {
  const binary = atob(hash.slice(5).replaceAll("-","+").replaceAll("_","/"));
  const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
  const plain = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
  return parseDeck(JSON.parse(await new Response(plain).text()));
}
