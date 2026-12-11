import FinalRoundButtonControls from "./FinalRoundButtonControls";
import FinalRoundPointTotals from "./FinalRoundPointTotals";
import TeamControls from "./TeamControls";
import HideGameQuestions from "./HideGameQuestions";
import { Game, WSEvent } from "../types";
import { Undo2 } from "lucide-react";
import { Dispatch, SetStateAction } from "react";
import { useTranslation } from "react-i18next";

interface GameDisplayProps {
  setGame: Dispatch<SetStateAction<Game | null>>;
  game: Game;
  send: (data: WSEvent) => void;
  timerStarted: boolean;
  timerCompleted: boolean;
}

export default function GameDisplay({
  setGame,
  game,
  send,
  timerStarted,
  timerCompleted,
}: GameDisplayProps) {
  const { t } = useTranslation();

  if (game.rounds == null) {
    {
      /* SHOW ERRORS TO ADMIN */
    }
    return <p className="py-20 text-center text-2xl text-secondary-900">[{t("Please load a game")}]</p>;
  }

  const awards = game.point_awards ?? [];
  const lastAward = awards[awards.length - 1];
  const canAward = !game.title && !game.is_final_round && game.point_tracker[game.round] > 0
    && !awards.some(award => award.round === game.round);

  let current_screen;
  if (game.title) {
    current_screen = t("title");
  } else if (!game.is_final_round) {
    current_screen = `${t("round")} ${t("number", {
      count: game.round + 1,
    })}`;
  } else if (!game.is_final_second) {
    current_screen = `${t("Final Round")} ${t("number", { count: 1 })}`;
  } else {
    current_screen = `${t("Final Round")} ${t("number", { count: 2 })}`;
  }

  // var put it into function scope
  const current_round = game.rounds[game.round];
  console.debug("Current round:", current_round);

  return (
    <div>
      <div className="flex-col space-y-5 p-5">
        <hr />
        <div className="flex flex-row items-baseline justify-evenly">
          {/* CURRENT SCREEN TEXT */}
          <p id="currentScreenText" className="pt-5 text-center text-2xl text-foreground">
            {" "}
            {t("Current Screen")}: {current_screen}
          </p>
        </div>

        <div className="flex grow flex-row space-x-10">
          {/* TITLE SCREEN BUTTON */}
          <button
            id="titleCardButton"
            className="grow rounded border-4 bg-secondary-300 p-10 text-2xl text-foreground"
            onClick={() => {
              game.title = true;
              game.round = 0;
              game.is_final_round = false;
              game.is_final_second = false;

              send({ action: "data", data: game });
            }}
          >
            {t("Title Card")}
          </button>

          <HideGameQuestions game={game} setGame={setGame} send={send} />

          {/* FINAL ROUND BUTTON */}
          {game.final_round?.length > 0 ? (
            <button
              id="finalRoundButton"
              className="grow rounded border-4 bg-secondary-300 p-10 text-2xl text-foreground"
              onClick={() => {
                game.title = false;
                game.is_final_round = true;
                game.is_final_second = false;

                send({ action: "data", data: game });
                send({
                  action: "set_timer",
                  data: game.final_round_timers[0],
                });
              }}
            >
              {t("Final Round")}
            </button>
          ) : null}

          {/* ROUND SELECTOR */}
          <select
            className="grow rounded border-4 bg-secondary-300 p-10 text-2xl text-foreground"
            id="roundSelector"
            value={game.round}
            onChange={(e) => {
              game.round = parseInt(e.target.value);
              game.is_final_round = false;
              game.is_final_second = false;
              game.teams[0].mistakes = 0;
              game.teams[1].mistakes = 0;
              game.title = false;

              send({ action: "data", data: game });
            }}
          >
            {game.rounds.map((key, index) => (
              <option value={index} key={`round-select-${index}`}>
                {t("round")} {t("number", { count: index + 1 })}
              </option>
            ))}
          </select>
        </div>
        {/* START ROUND 1 BUTTON */}
        <div className="flex flex-row space-x-10">
          <button
            id="startRoundOneButton"
            className="grow rounded border-4 bg-secondary-300 p-10 text-2xl text-foreground"
            onClick={() => {
              game.title = false;
              game.is_final_round = false;
              game.is_final_second = false;
              game.round = 0;

              send({ action: "data", data: game });
            }}
          >
            {t("Start Round 1")}
          </button>

          {/* NEXT ROUND BUTTON */}
          <button
            className="grow rounded border-4 bg-secondary-300 p-10 text-2xl text-foreground"
            id="nextRoundButton"
            onClick={() => {
              game.title = false;
              game.is_final_round = false;
              game.is_final_second = false;
              game.teams[0].mistakes = 0;
              game.teams[1].mistakes = 0;
              if (game.round < game.rounds.length - 1) {
                game.round = game.round + 1;
              }

              console.debug(game.round);
              send({ action: "data", data: game });
            }}
          >
            {t("Next Round")}
          </button>
          <button
            id="showMistakeButton"
            className="flex grow flex-row items-center justify-center rounded border-4 bg-secondary-300 p-10 text-2xl text-foreground"
            onClick={() => {
              send({ action: "show_mistake" });
            }}
          >
            <span aria-label="Show strike" className="text-4xl font-bold">×</span>
          </button>
          <button
            id="resetMistakesButton"
            className="grow rounded border-4 bg-secondary-300 p-10 text-2xl text-foreground"
            onClick={() => {
              for (const team in game.teams) {
                game.teams[team].mistakes = 0;
              }

              send({ action: "data", data: game });
            }}
          >
            {t("Reset Mistakes")}
          </button>
        </div>

        {/* GETS POINTS MISTAKE */}
        <div className="grid grid-flow-col grid-rows-2 gap-5">
          <TeamControls
            canAward={canAward}
            game={game}
            setGame={setGame}
            team={0}
            send={send}
          />
          <TeamControls
            canAward={canAward}
            game={game}
            setGame={setGame}
            send={send}
            team={1}
          />
        </div>
        <button
          id="undoPointsButton"
          type="button"
          disabled={!lastAward}
          className="inline-flex items-center gap-3 rounded border-2 border-secondary-500 px-4 py-2 text-lg text-foreground disabled:opacity-50"
          onClick={() => send({ action: "undo_points", score_revision: game.score_revision })}
        >
          <Undo2 size={20} aria-hidden="true" />
          <span>{t("Undo points")}</span>
          {lastAward && <span>· {game.teams[lastAward.team].name || t("team") + " " + (lastAward.team + 1)} +{lastAward.points} · {t("round")} {lastAward.round + 1}</span>}
        </button>
      </div>
      <hr />

      {/* IS NOT THE FINAL ROUND */}
      {!game.is_final_round ? (
        // GAME BOARD CONTROLS
        <div>
          <div className="flex flex-col space-y-2 px-10 pt-5">
            {/* QUESTION */}
            <p id="currentRoundQuestionText" className="text-3xl font-bold text-foreground">
              {current_round.question}
            </p>
            {/* POINT TRACKER */}
            <div className="flex flex-row items-center justify-between space-x-5 border-4 p-2">
              <div className="flex flex-row items-center space-x-5">
                <h3 id="pointsText" className="text-xl  text-foreground">
                  {t("Points")}:{" "}
                </h3>
                <h3 id="pointsNumberText" className="grow text-2xl  text-foreground">
                  {t("number", { count: game.point_tracker[game.round] })}
                </h3>
              </div>
              <div className="flex flex-row items-center space-x-2">
                <h3 id="multiplierText" className="text-xl text-foreground">
                  {t("multiplier")}:{" "}
                </h3>
                <h3 className="text-2xl text-foreground">x</h3>
                <input
                  type="number"
                  id="multiplierInput"
                  min="1"
                  className="w-24 border-2 bg-secondary-200 p-1 text-foreground placeholder:text-secondary-900"
                  value={current_round.multiply}
                  placeholder={t("multiplier")}
                  onChange={(e) => {
                    let value = parseInt(e.target.value);
                    if (value === 0) {
                      value = 1;
                    }
                    current_round.multiply = Math.max(1, value || 1);
                    game.point_tracker[game.round] = current_round.answers.reduce((n, a) => n + (a.trig ? a.pnt * current_round.multiply : 0), 0);

                    send({ action: "data", data: game });
                  }}
                />
              </div>
            </div>
          </div>

          {/* GAME BOARD BUTTONS */}
          <div className=" mx-10 mt-5 grid grid-flow-col grid-rows-4 gap-3  rounded border-4 p-3 text-white ">
            {current_round.answers.map((x, index) => (
              <div
                key={`answer-${index}`}
                className={`${
                  x.trig ? "bg-secondary-500 text-foreground" : "bg-primary-700"
                } rounded border-2 text-2xl font-extrabold uppercase`}
              >
                <button
                  className="flex min-h-full min-w-full flex-row items-center justify-center p-5"
                  id={`question${index}Button`}
                  onClick={() => {
                    x.trig = !x.trig;


                    if (x.trig) {
                      game.point_tracker[game.round] = game.point_tracker[game.round] + x.pnt * current_round.multiply;

                      send({ action: "reveal" });
                    } else {
                      game.point_tracker[game.round] = game.point_tracker[game.round] - x.pnt * current_round.multiply;
                      if (game.point_tracker[game.round] < 0) {
                        game.point_tracker[game.round] = 0;
                      }

                    }
                    send({ action: "data", data: game });
                  }}
                >
                  <div className="grow">{x.ans}</div>
                  <div id={`answer${index}PointsText`} className="p-2">
                    {t("number", { count: x.pnt })}
                  </div>
                </button>
              </div>
            ))}
          </div>

        </div>
      ) : (
        // FINAL ROUND
        <div>
          <div className="p-5">
            {/* FINAL ROUND TEXT */}
            <h2 id="finalRoundNumberText" className="py-5 text-center text-6xl text-foreground">
              {t("Final Round")} {t("number", { count: game.is_final_second ? 2 : 1 })}
            </h2>
            <hr />
            <div className="flex flex-row items-center justify-evenly space-x-5 py-5">
              {/* START FINAL ROUND 2 */}
              {!game.is_final_second ? (
                <button
                  id="startFinalRound2Button"
                  className={`rounded border-4 bg-secondary-300 p-5 text-3xl text-foreground ${timerStarted ? "opacity-50" : ""}`}
                  disabled={timerStarted}
                  onClick={() => {
                    console.debug(game);
                    game.is_final_second = true;
                    game.hide_first_round = true;

                    send({ action: "data", data: game });
                    send({
                      action: "set_timer",
                      data: game.final_round_timers[1],
                    });
                  }}
                >
                  {t("start")} {t("Final Round")} {t("number", { count: 2 })}
                </button>
              ) : (
                <div className="flex flex-row items-center justify-evenly space-x-5 py-5 text-foreground">
                  {/* GO BACK TO FINAL ROUND 1 */}
                  <button
                    id="backToRound1FinalButton"
                    className={`rounded border-4 bg-secondary-300 p-5 text-3xl ${timerStarted ? "opacity-50" : ""}`}
                    disabled={timerStarted}
                    onClick={() => {
                      game.is_final_round = true;
                      game.hide_first_round = false;
                      game.is_final_second = false;

                      send({ action: "data", data: game });
                      send({
                        action: "set_timer",
                        data: game.final_round_timers[0],
                      });
                    }}
                  >
                    {t("Back To")} {t("Final Round")} {t("number", { count: 1 })}
                  </button>
                  {game.is_final_second ? (
                    <div>
                      {/* REVEAL FIRST ROUND ANSWERS */}
                      {game.hide_first_round ? (
                        <button
                          id="revealFirstRoundFinalButton"
                          className="rounded border-4 bg-secondary-300 p-5 text-3xl text-foreground"
                          onClick={() => {
                            game.hide_first_round = false;

                            send({ action: "data", data: game });
                          }}
                        >
                          {t("Reveal First Round Answers")}
                        </button>
                      ) : (
                        // HIDE FIRST ROUND ANSWERS
                        <button
                          id="hideFirstRoundAnswersButton"
                          className="rounded border-4 bg-secondary-300 p-5 text-3xl text-foreground"
                          onClick={() => {
                            game.hide_first_round = true;

                            send({ action: "data", data: game });
                          }}
                        >
                          {t("Hide First Round Answers")}
                        </button>
                      )}
                    </div>
                  ) : null}
                </div>
              )}
              <div className="flex px-2">
                {!timerStarted ? (
                  /* START TIMER */
                  <button
                    id="startTimerButton"
                    className={`rounded border-4 bg-secondary-300 p-5 text-3xl text-foreground ${timerCompleted ? "opacity-50" : ""}`}
                    disabled={timerCompleted}
                    onClick={() => {
                      if (game.is_final_second) {
                        send({
                          action: "start_timer",
                          data: game.final_round_timers[1],
                        });
                      } else {
                        send({
                          action: "start_timer",
                          data: game.final_round_timers[0],
                        });
                      }
                    }}
                  >
                    {t("Start Timer")}
                  </button>
                ) : (
                  /* STOP TIMER */
                  <button
                    id="stopTimerButton"
                    className="rounded border-4 bg-secondary-300 p-5 text-3xl text-foreground"
                    onClick={() => {
                      send({ action: "stop_timer" });
                    }}
                  >
                    {t("Stop Timer")}
                  </button>
                )}
                <button
                  className={`ml-2 rounded border-4 bg-secondary-300 p-5 text-3xl text-foreground ${!timerStarted ? "" : "opacity-50"}`}
                  disabled={timerStarted}
                  id="resetTimerButton"
                  onClick={() => {
                    if (!timerStarted) {
                      if (game.is_final_second) {
                        send({
                          action: "set_timer",
                          data: game.final_round_timers[1],
                        });
                      } else {
                        send({
                          action: "set_timer",
                          data: game.final_round_timers[0],
                        });
                      }
                    }
                  }}
                >
                  {t("Reset Timer")}
                </button>
              </div>
            </div>
            <FinalRoundPointTotals game={game} />
            {/* FINAL ROUND QUESTIONS AND ANSWERS */}
            <FinalRoundButtonControls game={game} setGame={setGame} send={send} />
          </div>
        </div>
      )}
    </div>
  );
}
