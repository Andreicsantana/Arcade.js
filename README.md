<div align="center">

# 🕹️ ARCADE.JS

**A retro arcade cabinet hub built with pure HTML, CSS, and Vanilla JavaScript — zero frameworks, zero build tools.**

![Status](https://img.shields.io/badge/Status-In%20Development-F59E0B?style=for-the-badge)
![Stack](https://img.shields.io/badge/Stack-HTML5%20%7C%20CSS3%20%7C%20ES%20Modules-3B82F6?style=for-the-badge)

![Robot Run](https://img.shields.io/badge/Robot%20Run-Ready-39ff88?style=flat-square)
![Snake](https://img.shields.io/badge/Snake-Ready-b967ff?style=flat-square)
![Space Invaders](https://img.shields.io/badge/Space%20Invaders-Ready-21e6ff?style=flat-square)

</div>

---

## Overview

**ARCADE.JS** brings three classic mini-games together inside a retro arcade cabinet interface featuring a CRT scanline screen, neon marquee, selectable cartridges, and a control panel.

Each game lives in its own isolated module (`html` + `css` + `js`) and exports a simple lifecycle contract: `init(gameArea)` and `destroy()`. The hub ([`hub.js`](GameHub/hub.js)) dynamically imports the selected cartridge, mounts it onto the cabinet screen, and cleanly tears down event listeners and styles when exiting — preventing leaks between games.

---

## Games

| Game | Genre | Controls | Highlights |
|---|---|---|---|
| **Robot Run** | Endless Runner | `Space` / `↑` to jump | Animated sprites (run, jump, death), endless obstacles, survival-time scoring |
| **Snake** | Classic Arcade | `↑` `↓` `←` `→` | Dynamic grid, randomized food colors, restart screen |
| **Space Invaders** | Shoot 'em Up | `←` `→` / `A` `D` to move, `Space` to shoot | Enemy waves, incoming fire, lives system, progressive speed per level |

All three games follow the same flow: **Start Screen → Gameplay → Game Over (Play Again)**.

---

## Project Structure

```text
GameHub/
├── hub.html                     # Arcade cabinet markup
├── hub.css                      # Visual identity (CRT, marquee, cartridges, control panel)
├── hub.js                       # Dynamic game loader and lifecycle manager
│
├── robotBoy/
│   ├── robotBoy.html
│   ├── robotBoy.css
│   ├── robotBoy.js              # Exports init(gameArea) / destroy()
│   └── assets/                  # Sprite sheets (Idle, Run, Jump, Dead, etc.)
│
├── snakeGame/
│   ├── snakeGame.html
│   ├── snakeGame.css
│   ├── snakeGame.js             # Exports init(gameArea) / destroy()
│   └── assets/                  # Eating sound effect
│
└── SpaceInvaders/
    └── src/
        ├── spaceInvaders.html
        ├── spaceInvaders.css
        ├── spaceInvaders.js     # Exports init(gameArea) / destroy()
        ├── classes/
        │   ├── Player.js
        │   ├── Invader.js
        │   └── Projectile.js
        ├── utils/
        │   └── constantes.js
        └── assets/
            ├── images/
            └── audios/
```

---

## Modular Architecture

Every game exports a default object with two lifecycle methods:

```js
export default {
    init,     // Mounts the game inside the provided container element
    destroy,  // Cleans up listeners, styles, and DOM state on exit
};
```

When a player selects a cartridge, the hub dynamically imports only that module:

```js
const games = {
    robotBoy: () => import('./robotBoy/robotBoy.js'),
    snakeGame: () => import('./snakeGame/snakeGame.js'),
    spaceInvaders: () => import('./SpaceInvaders/src/spaceInvaders.js'),
};

const module = await games[gameName]();
currentGame = module.default;
currentGame.init(gameArea);

// On exit:
currentGame.destroy();
```

This keeps the hub decoupled from individual games. Adding a new game only requires creating a folder implementing `init`/`destroy` and registering it in `games` inside [`hub.js`](GameHub/hub.js).

---

## Running Locally

Because the hub uses `fetch()` for HTML/CSS templates and native ES module `import()`, it must be served over `http://` rather than opened directly via `file://`.

**Python:**
```bash
cd GameHub
python3 -m http.server 8000
```
Then open `http://localhost:8000/hub.html`.

**Node.js:**
```bash
npx serve GameHub
```

**VS Code:**
Right-click `GameHub/hub.html` and choose **Open with Live Server** using the [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) extension.

> [!NOTE]
> The `"Press Start 2P"` pixel font is loaded from Google Fonts on first launch and cached by the browser afterward.

---

## Tech Stack

- **HTML5 & CSS3** (no preprocessors)
- **Vanilla JavaScript** (ES Modules, no frameworks or bundlers)
- **Canvas 2D API** (Snake & Space Invaders)
- **CSS Animations + JS Sprite Swapping** (Robot Run)

---

## License

Personal project built for learning and portfolio purposes.
