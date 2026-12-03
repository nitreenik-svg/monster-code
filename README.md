# Monster Code

**Play in the browser: https://nitreenik-svg.github.io/monster-code/**

A game that drills programming basics until they are automatic. Every skill starts at rank **F**.

- **10 stages**, from bits to graphs: machine numbers, logic, Python values, conditions, loops, collections, functions, algorithms, data structures, how a computer works.
- **49 skills**, each with its own rank on a 43-step ladder — F, E, D, C, B, A, S, SS, SSS, SR, SSR, UR, LR, MR, X, XX, XXX+ — and then endless ★ stars.
- The rank is decided by your **last 10 tasks**: 9+ correct within the time limit — up, 6 or fewer — down. From rank C a timer appears and gets stricter with every step.
- Tasks are **generated forever**: answer questions, predict what code prints, find the bug, write code that is checked by tests.
- A **boss** guards every stage. Skills you don't train **rust**.
- English, Deutsch, Русский.

Progress is saved in your browser (Settings → download it to move to another device).

## How it works

The game logic is the original Python program. In the browser it runs through [Pyodide](https://pyodide.org) (Python compiled to WebAssembly), so the first visit downloads about 10 MB. No server, no account.

Files: `index.html`, `style.css`, `app.js` (interface), `pysrc.js` (the game's Python package, bundled).

---

**DE:** Ein Spiel, das Programmiergrundlagen trainiert, bis sie automatisch sitzen. Sprache in den Einstellungen umschalten.
**RU:** Игра, которая доводит базу программирования до автоматизма. Язык переключается вверху справа.
