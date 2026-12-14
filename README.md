# Cubed

A twisty puzzle cube where every face is a playable mini-game. Twist the rows, spin the cube, and play each face even while it's scrambled.

## Cubes

| Cube | Faces |
| --- | --- |
| **Studio** | Beat sequencer, Clock, Slide puzzle, Mines, Write, Draw |
| **Arcade** | Whack-a-Blob, Reflex, Lucky Slots, Stacker, Tic-Tac-Toe, Echo |
| **Garden** | Mochi the pet, Fortune Cookies, Garden, Bubble Wrap, Lanterns, Kalimba |
| **Space** | Asteroid Miner, Stargazer, Launch, Alien Translator, Docking, Planet Maker |
| **Kitchen** | Order Up, Pancake Flip, Sushi Belt, Spice Match, Fridge Poetry, Egg Timer |
| **Ocean** | Gone Fishin', Sonar Hunt, Pearl Merge, Lighthouse, Aquarium, Crab Race |
| **Spooky** | Potion Lab, Ghost Cups, Flashlight, Pumpkin Carver, Crystal Ball, Haunted Organ |
| **Snow Day** | Penguin Slide, Ski Slalom, Snowball Toss, Snowflake Maker, Snowman, Aurora |

Pick a cube from the main menu (click the Cubed logo to get back to it). Each cube has four quests; click the star counter to see them all. Stars from quests unlock the Garden (2★), Space (5★), Kitchen (8★), Ocean (11★), Spooky (14★) and Snow Day (18★) cubes. Finish a cube's four quests and four harder **gold quests** appear. Press **Scramble** to race the clock: the timer starts on your first twist and stops when the cube is solved. Best times are saved in your browser and earn a speed medal (gold under 1:30, silver under 4:00).

## Rewards

Every star, gold ones too, counts toward the **Rewards** sheet (gift button, or your rank on the main menu):

- **Ranks**: Fresh Cube, Twister, Solver, Cube Wizard, Grand Cubemaster
- **Cube finishes**: classic black, snow white, maple wood, frosted glass, and solid gold for collecting every regular star
- **Rooms**: sunset, neon arcade, starry night, aurora
- **Twist sounds**: wooden, bubbly, retro arcade, xylophone
- **Win parties**: confetti, fireworks, balloons, snowfall, victory spin
- **Trophies**: 13 badges, five of them hidden

## Running it

It's a static site with no build step. Serve the folder with any web server, or turn on GitHub Pages for this repository (Settings → Pages → Deploy from a branch → `main`, `/ (root)`).

The cube is drawn with the browser's **HTML-in-Canvas** feature, so it needs **Chrome or Edge 157+** (or the Claude desktop app) on a computer. Other browsers see a short page explaining how to open it.

## Files

- `index.html`: page markup and every face's HTML
- `css/`: `base.css` (Studio faces and page), `themes.css` (themed faces), `kitchen.css`, `ocean.css`, `spooky.css`, `snow.css` (the newer cubes), `hud.css` (game interface)
- `js/engine.js`: the WebGL cube engine (twisting, picking, HTML-in-Canvas hit testing)
- `js/sound.js`: synthesized Web Audio sounds, no samples
- `js/kit.js`: small shared helpers for the newer cubes
- `js/apps-studio.js`, `js/apps-themes.js`, `js/apps-kitchen.js`, `js/apps-ocean.js`, `js/apps-spooky.js`, `js/apps-snow.js`: the face apps
- `js/game.js`: main menu, themes, quests, stars, races, rewards
- `media/`: face thumbnails and cube pictures for the menus
- `js/unsupported.js`: fallback page for browsers without HTML-in-Canvas

## Test mode

To try everything without earning stars, open the browser console and type `no_fun_mode = true`. Every cube, reward and gold quest unlocks, on a separate save, so your real progress is untouched. Type `no_fun_mode = false`, or click the yellow **Test mode** badge, to go back.
