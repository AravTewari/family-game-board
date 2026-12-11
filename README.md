# Family Game Board

Open [the game](https://aravtewari.github.io/family-game-board/). The controls open first. Select **Open audience board** to open a second window in the same browser. Move it to the portrait display. Double-click the board for full screen.

## Saved question sets

Select a name under **Saved question sets**, then select **Play set**. Every laptop reads the same [question-bank.csv](./question-bank.csv) from GitHub. Select **Refresh** to see recent edits. Scores and revealed answers belong to the browser running that game.

To change the bank, edit the CSV on GitHub, or select **Save current set to bank** in the game. From the question editor, select **Save to question bank**. Enter a name for the set. Saving from the game needs a fine-grained GitHub token for this repository with Contents read and write access. The control tab holds the token in memory. All names, questions, and answers saved to the bank are public.

Each CSV row holds one answer. Use the same set name, stage, round number, and question for all answers in one round. Use `round` or `final` for the stage. Round numbers start at 1 for each stage. For a regular round, enter a multiplier and the points for each answer. The final timers are in seconds.

## Play

Select **New set** to write questions or **Import questions** to load a Famf JSON file. Use **Edit questions** to change the current set. Select **Start Round 1**, then select answers as the teams guess. Award the round to a team with **Gets Points**. Use **Undo points** to correct an award.

Select **Test ringer** or **Test buzzer** on the control laptop. The board plays the original [Friendly Feud recordings](https://github.com/joshzcold/Friendly-Feud/tree/23ff44744bb9fe1241023961e1772bc311f7f96f/public) through the laptop’s selected audio output. A correct answer or a points award plays the ringer. A strike plays the buzzer. The browser loads the clips from GitHub when you first interact with the controls. **Game sounds** switches game cues on or off.

**Export questions** saves the current set to a JSON file. **Copy game link** creates a link to a snapshot of that one set.

## Development

Use Node.js 22.12 or later. Install dependencies with `npm ci`. Start the development server with `npm run dev`. Run `npm run build` to produce the site in `docs/`. GitHub Pages serves that folder from the main branch.

The host controls and question editor are adapted from [Friendly Feud](https://github.com/joshzcold/Friendly-Feud) under the included MIT license. Fontsource distributes Oswald and Source Serif 4 under the SIL Open Font License. The site includes those licenses in the licenses directory.
