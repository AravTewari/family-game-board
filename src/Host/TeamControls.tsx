import { getTeamDisplayName } from "../utils";
import { Game, WSEvent } from "../types";
import { Dispatch, SetStateAction } from "react";
import { useTranslation } from "react-i18next";

interface TeamControlsProps {
  game: Game;
  setGame: Dispatch<SetStateAction<Game | null>>;
  team: number;
  send: (data: WSEvent) => void;
  canAward: boolean;
}

export default function TeamControls({ game, setGame, team, send, canAward }: TeamControlsProps) {
  const { t } = useTranslation();

  function TeamMistakeButton() {
    return (
      <button
        id={`team${team}MistakeButton`}
        onClick={() => {
          if (game.teams[team].mistakes < 3) game.teams[team].mistakes++;
          send({ action: "data", data: game });
          send({
            action: "mistake",
            data: game.teams[team].mistakes,
          });
        }}
      >
        {getTeamDisplayName(game.teams[team].name, team, t)}: {t("mistake")}
      </button>
    );
  }

  return (
    <>
      <button
        disabled={!canAward}
        id={`team${team}GivePointsButton`}
        onClick={() => send({ action: "award_points", team, round: game.round, score_revision: game.score_revision })}
      >
        {getTeamDisplayName(game.teams[team].name, team, t)}: {t("Gets Points")}
      </button>
      <TeamMistakeButton />
    </>
  );
}
