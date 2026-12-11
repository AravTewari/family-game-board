import { parseDeck } from "./deck";
import { useState } from "react";
import { useTranslation } from "react-i18next";

export default function Editor({ initial, onSave, onPublish, onCancel }) {
  const { t } = useTranslation();
  const [error, setError] = useState("");
  const [game, setGame] = useState(() => structuredClone(initial));
  return (
    <div className="editor min-h-screen bg-background">
      <div className="p-5">
        <div className="flex-col space-y-5 py-10">
          <h1 className="text-3xl font-bold">Edit questions</h1>
          <p className="text-3xl text-foreground">{t("rounds")}</p>
          <div className="flex flex-col space-y-3 border-2 p-3">
            {game.rounds.map((r, index) => (
              <div key={`round-${index}`} className="flex flex-col space-y-3 border-2 p-3">
                <div className="flex flex-row space-x-3">
                  <input
                    id={`round${index}QuestionInput`}
                    className="w-full border-2 bg-secondary-300 p-2 text-foreground"
                    value={r.question}
                    placeholder={t("question")}
                    onChange={(e) => {
                      r.question = e.target.value;
                      setGame((prv) => ({ ...prv }));
                    }}
                  />
                  <input
                    id={`round${index}QuestionMultiplierInput`}
                    type="number"
                    min="1"
                    className="w-15 border-2 bg-secondary-300 p-2 text-foreground"
                    value={r.multiply}
                    placeholder={t("multiplier")}
                    onChange={(e) => {
                      let value = parseInt(e.target.value);
                      if (value === 0) {
                        value = 1;
                      }
                      r.multiply = value;
                      setGame((prv) => ({ ...prv }));
                    }}
                  />
                </div>
                <div className="border-2 p-2">
                  {r.answers.map((a, ain) => (
                    <div className="flex flex-row space-x-3 pb-2" key={`round-${index}-answer-${ain}`}>
                      <input
                        id={`round${index}Answer${ain}NameInput`}
                        className="border-2 bg-secondary-300 p-2 text-foreground"
                        value={a.ans}
                        placeholder={t("Answer")}
                        onChange={(e) => {
                          a.ans = e.target.value;
                          setGame((prv) => ({ ...prv }));
                        }}
                      />
                      <input
                        id={`round${index}Answer${ain}PointsInput`}
                        type="number"
                        min="0"
                        className="border-2 bg-secondary-300 p-2 text-foreground"
                        value={a.pnt}
                        placeholder={t("points")}
                        onChange={(e) => {
                          a.pnt = parseInt(e.target.value);
                          setGame((prv) => ({ ...prv }));
                        }}
                      />
                      <button
                        id={`round${index}Answer${ain}RemoveButton`}
                        onClick={() => {
                          r.answers.splice(ain, 1);
                          setGame((prv) => ({ ...prv }));
                        }}
                        className="bg-failure-200 px-3 text-xl hover:shadow-md"
                      >
                        -
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex flex-row space-x-3 py-2">
                  <button
                    id={`round${index}AnswerAddButton`}
                    onClick={() => {
                      r.answers.push({ ans: "", pnt: 0 });
                      setGame((prv) => ({ ...prv }));
                    }}
                    className="text-md rounded-md bg-success-200 px-3 py-1 hover:shadow-md"
                  >
                    {t("Answer")} +
                  </button>
                  <button
                    id={`round${index}AnswerRemoveButton`}
                    onClick={() => {
                      game.rounds.splice(index, 1);
                      setGame((prv) => ({ ...prv }));
                    }}
                    className="text-md rounded-md bg-failure-200 px-3 py-1 hover:shadow-md"
                  >
                    {t("round")} -
                  </button>
                </div>
              </div>
            ))}
            <div className="pt-5">
              <button
                id="roundAddButton"
                onClick={() => {
                  game.rounds.push({
                    question: "",
                    answers: [{ ans: "", pnt: 0 }],
                    multiply: 1,
                  });
                  setGame((prv) => ({ ...prv }));
                }}
                className="text-md rounded-md bg-success-200 px-3 py-1 hover:shadow-md"
              >
                {t("round")} +
              </button>
            </div>
          </div>
        </div>

        <div className="flex-col space-y-5 py-10">
          <div className="flex flex-row items-end space-x-10">
            <p className="text-3xl text-foreground">{t("Fast Money")}</p>
            <div>
              <p id="finalRound1TimerText" className="text-secondary-900">
                {t("timer")} {t("number", { count: 1 })}
              </p>
              <input
                id="finalRound1TimerInput"
                type="number"
                min="0"
                className="border-2 bg-secondary-300 p-2 text-foreground"
                value={game.final_round_timers[0]}
                placeholder={`${t("timer")} ${t("number", { count: 1 })}`}
                onChange={(e) => {
                  game.final_round_timers[0] = parseInt(e.target.value);
                  setGame((prv) => ({ ...prv }));
                }}
              />
            </div>
            <div>
              <p id="finalRound2TimerText" className="text-secondary-900">
                {t("timer")} {t("number", { count: 2 })}
              </p>
              <input
                id="finalRound2TimerInput"
                type="number"
                min="0"
                className="border-2 bg-secondary-300 p-2 text-foreground"
                value={game.final_round_timers[1]}
                placeholder={`${t("timer")} ${t("number", { count: 2 })}`}
                onChange={(e) => {
                  game.final_round_timers[1] = parseInt(e.target.value);
                  setGame((prv) => ({ ...prv }));
                }}
              />
            </div>
          </div>
          <div className="border-2 p-3">
            {game.final_round.map((q, qin) => (
              <div key={`final-round-${qin}`} className="flex flex-col space-y-2 pt-5">
                <input
                  id={`finalRoundQuestion${qin}Input`}
                  className="border-2 bg-secondary-300 p-2 text-foreground"
                  value={q.question}
                  onChange={(e) => {
                    q.question = e.target.value;
                    setGame((prv) => ({ ...prv }));
                  }}
                />
                <div className="border-2 p-3">
                  {q.answers.map((a, ain) => (
                    <div className="flex flex-row space-x-3 pb-2" key={`final-round-${qin}-answer-${ain}`}>
                      <input
                        id={`finalRoundQuestion${qin}Answer${ain}Input`}
                        className="border-2 bg-secondary-300 p-2 text-foreground"
                        value={a[0]}
                        placeholder={t("Answer")}
                        onChange={(e) => {
                          a[0] = e.target.value;
                          setGame((prv) => ({ ...prv }));
                        }}
                      />
                      <input
                        id={`finalRoundQuestion${qin}AnswerPoints${ain}Input`}
                        type="number"
                        min="0"
                        className="border-2 bg-secondary-300 p-2 text-foreground"
                        value={a[1]}
                        placeholder={t("points")}
                        onChange={(e) => {
                          a[1] = parseInt(e.target.value);
                          setGame((prv) => ({ ...prv }));
                        }}
                      />
                      <button
                        id={`finalRoundQuestion${qin}RemoveAnswerButton`}
                        onClick={() => {
                          q.answers.splice(ain, 1);
                          setGame((prv) => ({ ...prv }));
                        }}
                        className="bg-failure-200 px-3 text-xl hover:shadow-md"
                      >
                        -
                      </button>
                    </div>
                  ))}
                  <button
                    id={`finalRoundQuestion${qin}AddAnswerButton`}
                    onClick={() => {
                      q.answers.push(["", 0]);
                      setGame((prv) => ({ ...prv }));
                    }}
                    className="text-md rounded-md bg-success-200 px-3 py-1 hover:shadow-md"
                  >
                    {t("Answer")} +
                  </button>
                  <div className="pt-5">
                    <button
                      id={`finalRoundQuestion${qin}RemoveQuestionButton`}
                      onClick={() => {
                        game.final_round.splice(qin, 1);
                        setGame((prv) => ({ ...prv }));
                      }}
                      className="text-md rounded-md bg-failure-200 px-3 py-1 hover:shadow-md"
                    >
                      {t("Question")} -
                    </button>
                  </div>
                </div>
              </div>
            ))}
            <div className="pt-5">
              <button
                id={`finalRoundAddQuestionButton`}
                onClick={() => {
                  game.final_round.push({
                    question: `${t("question")} ${t("number", {
                      count: game.final_round.length + 1,
                    })}`,
                    answers: [],
                  });
                  setGame((prv) => ({ ...prv }));
                }}
                className="text-md rounded-md bg-success-200 px-3 py-1 hover:shadow-md"
              >
                {t("Question")} +
              </button>
            </div>
          </div>
        </div>

        {error !== "" ? (
          <div className="rounded-md bg-failure-500 p-2">
            <p className="font-semibold uppercase text-white">{t("error")}:</p>
            <p id="errorText" className="text-white">
              {error}
            </p>
          </div>
        ) : null}

        <div className="flex flex-row space-x-5 pt-5">
          <button
            id="newGameSubmitButton"
            className="rounded-md bg-success-200 p-2 px-10 hover:shadow-md"
            onClick={() => {
              try { onSave(parseDeck(game)); }
              catch (error) { setError(error.message); }

            }}
          >
            Use on this laptop
          </button>
          <button onClick={()=>{
            try {onPublish(parseDeck(game));} catch(err){setError(err.message);}
          }}>Save to question bank</button>
          <button onClick={onCancel}>Cancel</button>
        </div>
      </div>
    </div>
  );
}
