# Tomorrow Gazette Arcade

[Play online](https://honey-badger-labs.github.io/tg-arcade/) · [The Observer](https://honey-badger-labs.github.io/the-observer/) · [Main shelf](https://honey-badger-labs.github.io/)

Serve `dist` with `python3 -m http.server 8000 --directory dist --bind 127.0.0.1`. Open [localhost](http://127.0.0.1:8000/). No dependencies or build steps. Check mobile controls and the two return links before release.

The portal is a single static page. Test the eleven game links, genre filters, surprise button and recent games and clear control. Keep the main shelf entry stable when adding games.

## Game directory

| Play | Source repository | Suggested first contribution |
| --- | --- | --- |
| [SustainCity](https://honey-badger-labs.github.io/tg-arcade/sustaincity/index.html) | [Game source](dist/sustaincity/) | Add a second scenario |
| [Fractal Dive](https://honey-badger-labs.github.io/tg-arcade/fractal-dive/index.html) | [Game source](dist/fractal-dive/) | Profile rendering on mobile |
| [Star Choir](https://honey-badger-labs.github.io/tg-arcade/star-choir/index.html) | [Game source](dist/star-choir/) | Add a free-play instrument after Duet |
| [Orbit Rescue](https://honey-badger-labs.github.io/tg-orbit-rescue/) | [tg-orbit-rescue](https://github.com/Honey-Badger-Labs/tg-orbit-rescue) | Make a miss understandable |
| [Blackout](https://honey-badger-labs.github.io/tg-blackout/) | [tg-blackout](https://github.com/Honey-Badger-Labs/tg-blackout) | Light the clinic |
| [Quantum Escape](https://honey-badger-labs.github.io/tg-quantum-escape/) | [tg-quantum-escape](https://github.com/Honey-Badger-Labs/tg-quantum-escape) | Preview a mirrored move |
| [The Council](https://honey-badger-labs.github.io/tg-the-council/) | [tg-the-council](https://github.com/Honey-Badger-Labs/tg-the-council) | Make the pilot remember |
| [D.O.T. Lost in Time](https://honey-badger-labs.github.io/tg-dot-lost-in-time/) | [tg-dot-lost-in-time](https://github.com/Honey-Badger-Labs/tg-dot-lost-in-time) | Find the fern |
| [Civilisation 3000](https://honey-badger-labs.github.io/tg-civilisation-3000/) | [tg-civilisation-3000](https://github.com/Honey-Badger-Labs/tg-civilisation-3000) | Give Vera a memory |
| [The Last Editor](https://honey-badger-labs.github.io/tg-the-last-editor/) | [tg-the-last-editor](https://github.com/Honey-Badger-Labs/tg-the-last-editor) | Explain the morning edition |
| [Signal Drift](https://honey-badger-labs.github.io/tg-signal-drift/) | [tg-signal-drift](https://github.com/Honey-Badger-Labs/tg-signal-drift) | Explain a failed arrival |

## Release workflow

The main shelf links here once. Each game has an independent deployment and points back here and to the main shelf. A GitHub merge does not publish a Site. Check the current deployed version before editing. Coordinate through issues, state the base SHA, work in a branch and request independent review. Record tests, rollout and rollback in your PR.

The five former Civilisation mini-games have their own source repositories. Edit those instead of the historical copies in V9. The Civilisation navigation change is in [PR #4](https://github.com/Honey-Badger-Labs/tg-civilisation-3000/pull/4), Signal Drift and The Last Editor each have it in PR #2. Retain the old fragment redirects and browser scores on future deployments.


Run `node star-test.cjs` from the project root to verify rhythm rotations, shortest hints, daily puzzles and recent game ordering. Open Music, then Star Choir. On First light move Lyra left and Vela right. Expect three stars, a story reveal and a best of 2. Test mute, Next signal and Arcade, then clear the history.

Run `node dive-test.cjs` for the Mandelbrot scene and scoring checks. In a browser, play a signal, repeat the numbered lights, then dive. Check both sound states, Explore, Palette and the Arcade return link.

Run `node city-test.cjs` to enumerate all layouts in both modes. In Chrome, check shared edges, forecast accuracy, reload, undo and the end edition. The model uses fictional game points.
