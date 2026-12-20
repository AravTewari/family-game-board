import {parseDeck, sample} from "./deck";
export const key = "family-game-board-v1:" + new URL("./",location.href).pathname;
export function newGame(deck, teamNames = ["Sunflowers","Sea Otters"]) {
  const clean = parseDeck(deck);
  const final = () => clean.final_round.map(q => ({...q, selection:-1, points:0,input:"",revealed:false}));
  return {
    ...clean, final_round:final(), final_round_2:final(), title:true, title_text:"Friendly",
    teams:teamNames.map(name=>({name,points:0,mistakes:0})), round:0,
    point_tracker:clean.rounds.map(()=>0), point_awards:[], score_revision:0,
    is_final_round:false, is_final_second:false, hide_first_round:false, settings:{theme:"default",hide_questions:false},
    clock:{left:clean.final_round_timers[0],end:0,completed:false}, strike:null
  };
}
export function readSession() {
  const data = localStorage.getItem(key);
  if (!data) return newGame(sample);
  const game = JSON.parse(data);
  game.rounds.forEach((round, i) => {
    round.played ??= (!game.title && !game.is_final_round && game.round === i) ||
      round.answers.some(answer => answer.trig) || game.point_awards.some(award => award.round === i);
  });
  if (game.title_text === "Family") game.title_text = "Friendly";
  return game;
}
export function clockValue(clock) {
  return clock.end ? Math.max(0, Math.ceil((clock.end-Date.now())/1000)) : clock.left;
}
export function applyAction(game,event) {
  const {action,data,team} = event;
  if (action === "data") {
    if (!data.title && !data.is_final_round) data.rounds[data.round].played = true;
    return data;
  }
  if (action === "award_points") {
    const amount = game.point_tracker[game.round];
    if (!amount || game.title || game.is_final_round || !game.teams[team] || event.round !== game.round ||
        event.score_revision !== game.score_revision || game.point_awards.some(a=>a.round===game.round)) return;
    game.teams[team].points += amount;
    game.point_awards.push({team,round:game.round,points:amount,id:++game.score_revision});
  } else if (action === "undo_points") {
    if (event.score_revision !== game.score_revision) return;
    const award = game.point_awards.pop();
    if (!award) return;
    const team = game.teams[award.team];
    team.points = Math.max(0, team.points-award.points);
    game.score_revision++;
  } else if (action === "mistake" || action === "show_mistake") {
    game.strike={id:crypto.randomUUID(),count:data || 1,time:Date.now()};
  } else if (action === "set_timer") {
    game.clock = {left:data, end:0, completed:false};
  } else if (action === "start_timer") {
    game.clock = {left:game.clock.left, end:Date.now()+game.clock.left*1000, completed:false};
  } else if (action === "stop_timer" || action === "timer_complete") {
    game.clock = {left:clockValue(game.clock),end:0,completed:action==="timer_complete"};
  } else return;
  return game;
}
