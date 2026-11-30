# 🗺️ Wordland

**Type any word. It becomes a fog-covered fantasy island you can explore.**

Live demo: _paste your deployed link here_

## Project idea

Wordland turns a single word into a procedurally generated world. The word is hashed into a seed, so the same word always builds the same island, and no two words build the same one.

Each world has its own:

- **Terrain**: islands, beaches, meadows, forests, swamps, dunes, mountains and glaciers, generated with layered value noise, with a color tint unique to the word.
- **Name and lore**: a made-up place name ("Torishire, Dominion of Spaghetti"), six hidden landmarks with strange stories that mention your word, and three local creatures.
- **Goal**: every letter of your word is hidden somewhere on the island as a glowing relic. Explore through the fog, collect them all, and the word "awakens".

### Features

- Fog of war: the map only reveals as you walk
- Move with arrow keys / WASD, tap or click any lit tile to auto-walk (BFS pathfinding), or use the on-screen D-pad on phones
- "Ask the wind" compass hint that points toward the nearest missing letter
- Journal that fills with discoveries and lore
- Shareable links: the URL contains the word, so you can send someone your world
- Animated canvas rendering (rippling water, pulsing relics), win screen with confetti
- Responsive layout for desktop, tablet and mobile

### Tech

React 18 + Vite, HTML canvas for rendering, no other runtime dependencies. All generation code is in `src/world.js`; UI and game loop are in `src/App.jsx`.

## Run locally

```bash
npm install
npm run dev
```

Build for production: `npm run build` (output in `dist/`).

## Prompt used

> Bonus Task. AI only project
>
> Generate completely new React application with AI.
> Requirements: Project idea has to be original, fun and as non-basic as possible. The application must be fully functional, interactive, visually appealing, responsive and deployed.
>
> Submission:
> 1. Deployed application link
> 2. Github link with
>    1. your project code
>    2. Readme file with your project idea description and your exact prompt

_Built with Claude. Replace this section with your exact prompt if you phrased it differently._
