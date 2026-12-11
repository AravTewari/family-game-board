# Family Game Board

Open [the game](https://aravtewari.github.io/family-game-board/). The controls open first. Select **Open audience board** to open a second window in the same browser. Move it to the portrait display. Double-click the board for full screen.

Select **New set** to write questions or **Import questions** to load a Famf JSON file. Use **Edit questions** to change the current set. Select **Start Round 1**, then select answers as the teams guess. Award the round to a team with **Gets Points**. Use **Undo points** to correct an award.

The current game is saved in the browser on the laptop. Use **Copy game link** to open the question set as a new game on another laptop. Anyone who has that link can read its questions and answers. For a large set, select **Export questions**, transfer the JSON file, and import it on the other laptop.

## Development

Use Node.js 22.12 or later. Install dependencies with `npm ci`. Start the development server with `npm run dev`. Run `npm run build` to produce the site in `docs/`. GitHub Pages serves that folder from the main branch.

The host controls and question editor are adapted from [Friendly Feud](https://github.com/joshzcold/Friendly-Feud) under the included MIT license. Fontsource distributes Oswald and Source Serif 4 under the SIL Open Font License. The site includes those licenses in the licenses directory.
