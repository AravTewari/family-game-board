import assert from "node:assert/strict";
import {test} from "node:test";
import {readFileSync} from "node:fs";
import {readCSV,writeCSV} from "../src/bank.js";
import {parseDeck} from "../src/deck.js";
test("a bank preserves named sets, quoted text, round order and final timers",()=>{
  const sets=readCSV(readFileSync(new URL("../question-bank.csv",import.meta.url),"utf8"));
  const custom=parseDeck({rounds:[{question:'Name a red, round thing.',answers:[{ans:'"Apple"\nor cherry',pnt:21}]}],
    final_round:[{question:"Café food?",answers:[["Crêpe",5]]},{question:"Wild card?",answers:[]}], final_round_timers:[14,27]});
  sets.set("Grandma’s games",custom);
  assert.deepEqual(readCSV(writeCSV(sets)),sets);
});
test("a bad points field or conflicting question is rejected before changing the bank",()=>{
  const header="set,stage,round,question,multiplier,answer,points,timer_1,timer_2\n";
  const row="One,round,1,Color?,1,Green,10,20,25";
  assert.throws(()=>readCSV(header+row.replace("10","bad")));
  assert.throws(()=>readCSV(header+row+"\n"+row.replace("Color?","Animal?")));
});
