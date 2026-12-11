import type { CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import type { PointAward, Team } from "../types";
import FittedText from "./FittedText";

export default function AwardNotice({ award, team }: { award: PointAward; team: Team }) {
  const { t } = useTranslation();
  const name = team.name || t("team") + " " + (award.team + 1);
  return (
    <div className="aud-award-stage" role="status" aria-atomic="true" id="awardNotice">
      <div className="aud-ticket" data-team={award.team}>
        <div className="aud-ticket-heading">
          <i className="aud-star" aria-hidden="true" />
          <span>{t("Points awarded")}</span>
          <i className="aud-star" aria-hidden="true" />
        </div>
        <FittedText className="aud-award-team" text={name} id="awardTeamName" />
        <div className="aud-award-points">
          <strong id="awardAmount">+{t("number", { count: award.points })}</strong>
          <span>{t("points")}</span>
        </div>
        <div className="aud-ticket-total">
          <span>{t("Team total")}</span>
          <strong id="awardTeamTotal">{t("number", { count: team.points })}</strong>
        </div>
      </div>
      <div className="aud-paper-fall" aria-hidden="true">
        {[9, 82, 25, 93, 40, 66, 16, 75, 50, 33, 59, 88].map((position, i) =>
          <i key={position} style={{ left: position + "%", "--i": i } as CSSProperties} />
        )}
      </div>
    </div>
  );
}
