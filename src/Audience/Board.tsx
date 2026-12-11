import type { Game, Team } from "../types";
import { useTranslation } from "react-i18next";
import FittedText from "./FittedText";

function Scores({ teams }: { teams: Team[] }) {
  const { t } = useTranslation();
  return <footer className="aud-scores">
    {teams.map((team, i) => <div className="aud-team" key={i} data-team={i}>
      <div className="aud-team-meta">
        <span>{t("team")} {i + 1}</span>
        <span className="aud-mistakes" id={`team${i}MistakesList`} aria-label={`${team.mistakes} ${t("mistake")}`}>
          {"×".repeat(team.mistakes)}
        </span>
      </div>
      <div className="aud-team-line">
        <FittedText id={`team${i}TeamName`} text={team.name || t("team") + " " + (i + 1)} />
        <strong id={`roundPointsTeam${i + 1}`}>{t("number", { count: team.points })}</strong>
      </div>
    </div>)}
  </footer>;
}

export function Masthead({ label }: { label?: string }) {
  const { t } = useTranslation();
  return <header className="aud-masthead">
    <span className="aud-wordmark"><i aria-hidden="true" />Family Game Board</span>
    {label && <span className="aud-label">{label}</span>}
  </header>;
}

export default function Board({ game }: { game: Game }) {
  const { t } = useTranslation();
  const round = game.rounds?.[game.round];
  if (game.title || !round) {
    return <main className="aud-page aud-title">
      <div className="aud-title-art">
        <div className="aud-orbit" aria-hidden="true" />
        {game.settings.logo_url ? <img className="aud-title-image" id="titleLogoUserUploaded" src={game.settings.logo_url} alt={game.title_text || t("feud")} /> :
          <div className="aud-title-type" id="titleLogoImg">
            <FittedText className="aud-title-first" text={game.title_text || "Family"} />
            <FittedText className="aud-title-last" text="Game Board" />
          </div>}
      </div>
      <Scores teams={game.teams} />
    </main>;
  }
  const roundLabel = t("round") + " " + String(game.round + 1).padStart(2, "0");
  const showQuestion = !game.settings.hide_questions;
  return <main className="aud-page aud-round">
    <Masthead label={showQuestion ? roundLabel : undefined} />
    <section className="aud-question-line">
      <h1><FittedText text={showQuestion ? round.question : roundLabel} id={showQuestion ? "roundQuestionText" : undefined} /></h1>
      <div className="aud-bank">
        <span>{t("points")}{round.multiply > 1 && <b id="roundMultiplyText"> ×{round.multiply}</b>}</span>
        <strong id="roundPointsTeamtotal">{t("number", { count: game.point_tracker?.[game.round] ?? 0 })}</strong>
      </div>
    </section>
    <ol className="aud-rack" key={game.round} aria-label={t("Answers")}>
      {round.answers.map((answer, i) => <li key={i} id={`answer${i}Card`} className={answer.trig ? "aud-open" : ""}>
        <span className="aud-rank" id={answer.trig ? undefined : `answer${i}UnAnswered`}>{String(i + 1).padStart(2, "0")}</span>
        {answer.trig ? <>
          <FittedText text={answer.ans} className="aud-answer" id={`answer${i}Answered`} />
          <span className="aud-value" id={`answer${i}PointsText`}>{t("number", { count: answer.pnt })}</span>
        </> : <span className="aud-shutter" aria-hidden="true" />}
      </li>)}
    </ol>
    <Scores teams={game.teams} />
  </main>;
}
