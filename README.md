# Sambal Reef Grand Prix

![make.fun bounty](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)
![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/fazri141114/sambal-reef-grand-prix/rank.svg)
![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/fazri141114/sambal-reef-grand-prix/reward.svg)

An original kart racer for the make.fun bounty
[Make the best kart racer game](https://make.fun/bounty/best-kart-racer-game-20261222-1600).

Eight karts line up on the Coral Market Circuit, a reef-island track with a
harbour straight, a lighthouse hairpin, market stalls and a long coral sweep
back to the chequered finish. Race 3 laps against seven rivals, drift to
charge a boost, hit boost pads, and grab item boxes for Sambal Turbo, a
Bubble Shield, a Coconut Mine or a Starfruit Surge comeback.

## Play

Serve the `game/` folder with any static HTTP server and open `index.html`
in desktop Chrome. No network requests, no build step, no libraries.

- **WASD / Arrow keys** — drive
- **Shift** — drift (release for a boost)
- **Space / mouse click** — use item
- **P** — pause · **R** — restart · **M** — mute

## Layout

- `game/index.html` — page shell
- `game/src/config.js` — cup, track and racer definitions
- `game/src/track.js` — spline geometry and progress
- `game/src/karts.js` — kart physics and drifting
- `game/src/items.js` — item boxes, boost pads, mines
- `game/src/render.js` — island, karts, HUD, minimap, overlays
- `game/src/main.js` — race state, AI, laps, finish
- `game/src/input.js`, `game/src/audio.js` — controls and synthesized sound
- `main.ts` — hand-in program that writes the dossier
- `screenshots/` — real renders of the game

The first screenshot is the starting grid under the Sambal Reef GP gantry;
the others show lap 2 item racing and the final-lap run to the finish line.

## License

MIT — see `LICENSE`.
