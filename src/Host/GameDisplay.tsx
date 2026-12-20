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
    current_screen = game.draw ? "Team draw" : t("title");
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
    <div className={game.is_final_round ? "" : "host-grid"}>
      <div className="host-toolbar">
        <p id="currentScreenText">{t("Current Screen")} · {current_screen}</p>
          {/* ROUND SELECTOR */}
          <select
            aria-label="Select question"
            id="roundSelector"
            value={game.title || game.is_final_round ? "" : game.round}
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
            <option value="" disabled>Select a question…</option>
            {game.rounds.map((round, index) => (
              <option value={index} key={`round-select-${index}`}>
                {round.played ? "✓ " : ""}{round.question}
              </option>
            ))}
          </select>
      </div>
      <div className="host-actions">
        <div className="screen-actions">
          {/* TITLE SCREEN BUTTON */}
          <button
            id="titleCardButton"
            onClick={() => {
              game.title = true;
              delete game.draw;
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

        </div>
        {/* START ROUND 1 BUTTON */}
        <div className="round-actions">
          <button
            id="startRoundOneButton"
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
            onClick={() => {
              send({ action: "show_mistake" });
            }}
          >
            <span>Show strike</span>
          </button>
          <button
            id="resetMistakesButton"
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
        <div className="team-actions">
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
          className="inline-flex items-center gap-2"
          onClick={() => send({ action: "undo_points", score_revision: game.score_revision })}
        >
          <Undo2 size={20} aria-hidden="true" />
          <span>{t("Undo points")}</span>
          {lastAward && <span>· {game.teams[lastAward.team].name || t("team") + " " + (lastAward.team + 1)} +{lastAward.points} · {t("round")} {lastAward.round + 1}</span>}
        </button>
      </div>


      {/* IS NOT THE FINAL ROUND */}
      {!game.is_final_round ? (
        // GAME BOARD CONTROLS
        <div className="answer-desk">
          <div className="round-info">
            {/* QUESTION */}
            <p id="currentRoundQuestionText">
              {current_round.question}
            </p>
            {/* POINT TRACKER */}
            <div className="flex flex-row items-center justify-between gap-2">
              <div className="flex flex-row items-center space-x-5">
                <h3 id="pointsText">
                  {t("Points")}:{" "}
                </h3>
                <h3 id="pointsNumberText">
                  {t("number", { count: game.point_tracker[game.round] })}
                </h3>
              </div>
              <div className="flex flex-row items-center space-x-2">
                <h3 id="multiplierText">
                  {t("multiplier")}:{" "}
                </h3>
                <h3>x</h3>
                <input
                  type="number"
                  id="multiplierInput"
                  min="1"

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
          <div className="answer-grid">
            {current_round.answers.map((x, index) => (
              <div
                key={`answer-${index}`}
              >
                <button
                  aria-pressed={!!x.trig}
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
                  <span aria-hidden="true">{x.trig ? "✓" : index+1}</span><span>{x.ans}</span>
                  <div id={`answer${index}PointsText`} >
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
