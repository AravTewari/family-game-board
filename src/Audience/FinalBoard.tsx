import type { FinalRound } from "../types";
import { useTranslation } from "react-i18next";
import FittedText from "./FittedText";
import { Masthead } from "./Board";

export default function FinalBoard({ title, timer, total, first, second, hideFirst, win }: {
  title: string; timer: number; total: number; first: FinalRound[]; second: FinalRound[]; hideFirst: boolean; win: boolean;
}) {
  const { t } = useTranslation();
  return <main className="aud-page aud-final">
    <Masthead label={t("Final Round")} />
    <section className="aud-question-line">
      <h1><FittedText id="finalRoundTitle" text={title} /></h1>
      <div className="aud-bank"><span>{t("timer")}</span><strong id="finalRoundTimerValue">{timer}</strong></div>
    </section>
    <div className="aud-final-lists">
      {[first, second].map((answers, group) => <section className="aud-final-group" key={group}>
        <h2>{t("player")} {group + 1}</h2>
        <ol className="aud-rack">
          {answers.map((entry, i) => {
            const visible = entry.revealed && !(group === 0 && hideFirst);
            return <li key={i} className={visible ? "aud-open" : ""}>
              <span className="aud-rank">{String(i + 1).padStart(2, "0")}</span>
              {visible ? <>
                <FittedText className="aud-answer" id={`finalRound${group + 1}Answer${i}Text`} text={entry.input} />
                {entry.selection >= 0 && <span className="aud-value" id={`finalRound${group + 1}Answer${i}PointsTotalText`}>{entry.points}</span>}
              </> : <span className="aud-shutter" aria-hidden="true" />}
            </li>;
          })}
        </ol>
      </section>)}
    </div>
    <footer className="aud-final-total">
      <span>{t("total")}</span><strong id="finalRoundTotalPointsText">{total}</strong>
      {win && <em id="finalRoundWinText">{t("win")}</em>}
    </footer>
  </main>;
}
