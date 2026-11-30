# Lidless

**A 404 page where the dark opens its eyes.** Built for the [404 Hackathon by haX.baby](https://hax.baby/hack404).

- Live site: https://onion404.vercel.app/
- A broken link: https://onion404.vercel.app/this-does-not-exist

## The idea

A missing address goes black. A thin red slit appears in the dark, holds, then bubbles up and stretches open like liquid into one enormous eye while ink speed-lines draw outward and fade, staged like an anime reveal. After that, smaller eyes open in the dark around it, one at a time, and all of them look at you.

- **They watch, each in its own way.** One tracks you smoothly, one jumps in saccades, one lags heavily, one looks away and then snaps back to you, one darts. The eyes nearest your pointer stop all that, lock on, widen and tighten their pupils.
- **There are more.** After the first wave, hidden eyes crack open in the dark, trembling, some sideways. Rest your pointer and one opens beside it. With no pointer, they stare at the address you got wrong.
- **They are soft.** Every small eye is a spring-driven blob: it breathes, twitches, swells toward your pointer, squashes against its neighbours, and rings like jelly when you click (a pressure wave crosses the page). The small eyes bud off each other one by one, swell like bubbles and shove their neighbours aside for good, so the layout grows itself. The big eye stays as drawn.
- **They keep arriving.** The corner counts the open eyes. The note beside it goes from "Nothing is here" to "Something is here" to "All of them are here".
- **Each is drawn, not downloaded.** Iris fibres, broken rings, veins, lids and lashes are painted on a canvas in code. No images.
- **Each missing address has its own dark.** The path seeds the layout, the eye colours and the universe number.
- **Small things.** Click and the big eye flinches and its pupil snaps to a slit. Leave the tab and its title changes.

## Still a helpful 404

- Missing routes are served `404.html` by the static host (Netlify / Vercel) with **HTTP status 404**.
- Plain words: "404. There is no page at /x."
- The nearest page that still exists, found by matching the broken address against `sitemap.xml` (word overlap plus a Damerau-Levenshtein edit script), with the letters you got wrong underlined. And a Home link.
- The eyes are one canvas, hidden from assistive tech. Everything a visitor needs is real text and real links, reachable by keyboard.
- No flashing: nothing strobes or inverts the screen (photosensitivity safe).
- `prefers-reduced-motion`: a single still frame, nothing moves.
- No sound, no trackers, no cookies, no dependencies, no build step. One HTML file.
- Works without JavaScript (plain links) and offline (a small service worker).

## Run it locally

```sh
python -m http.server 8000   # open http://localhost:8000/404.html
```

## Files

| File | What it is |
|---|---|
| `404.html` | The whole page: styles, eyes, matcher. |
| `index.html` and folders | A few real pages so there is something to be lost from. |
| `sitemap.xml` | What the 404 page matches broken addresses against. |
| `sw.js` | Offline fallback. |

## AI assistance

Built with Claude (Anthropic) as a coding and brainstorming assistant. It helped develop the concept across several rejected directions and wrote the code and copy under my direction.

## Credits

Fonts via Google Fonts, SIL Open Font License: Shippori Mincho B1, IBM Plex Mono. Built by [oniondas](https://github.com/oniondas). MIT licence.
