# Cubed

A twisty puzzle cube where every face is a playable mini-game. Twist the rows, spin the cube, and play each face even while it's scrambled.

## Cubes

| Cube | Faces |
| --- | --- |
| **Studio** | Beat sequencer, Clock, Slide puzzle, Mines, Write, Draw |
| **Arcade** | Whack-a-Blob, Reflex, Lucky Slots, Stacker, Tic-Tac-Toe, Echo |
| **Garden** | Mochi the pet, Fortune Cookies, Garden, Bubble Wrap, Lanterns, Kalimba |
| **Space** | Asteroid Miner, Stargazer, Launch, Alien Translator, Docking, Planet Maker |

Pick a cube from the main menu (click the Cubed logo to get back to it). Each cube has four quests; click the star counter to see them all. Stars from quests unlock the Garden (2★) and Space (5★) cubes. Press **Scramble** to race the clock: the timer starts on your first twist and stops when the cube is solved. Best times are saved in your browser.

## Running it

It's a static site with no build step. Serve the folder with any web server, or turn on GitHub Pages for this repository (Settings → Pages → Deploy from a branch → `main`, `/ (root)`).

The cube is drawn with the browser's **HTML-in-Canvas** feature, so it needs **Chrome or Edge 157+** (or the Claude desktop app) on a computer. Other browsers see a short page explaining how to open it.

## Files

- `index.html`: page markup and every face's HTML
- `css/`: `base.css` (Studio faces and page), `themes.css` (themed faces), `hud.css` (game interface)
- `js/engine.js`: the WebGL cube engine (twisting, picking, HTML-in-Canvas hit testing)
- `js/sound.js`: synthesized Web Audio sounds, no samples
- `js/apps-studio.js`, `js/apps-themes.js`: the face apps
- `js/game.js`: main menu, themes, quests, stars, races
- `js/unsupported.js`: fallback page for browsers without HTML-in-Canvas
