# Field 404

**A 404 page where something heavy is drifting through the stars.** Built for the [404 Hackathon by haX.baby](https://hax.baby/hack404).

- Live site: https://oniondas.github.io/onion404/
- A broken link: https://oniondas.github.io/onion404/this-does-not-exist
- Others: [/departurs](https://oniondas.github.io/onion404/departurs) (typo), [/blog/umbrellas](https://oniondas.github.io/onion404/blog/umbrellas) (moved)

## The idea

Cosmic horror is about scale and indifference, so the page shows almost nothing. A missing address opens onto a field of stars. The address you typed sits low on the page with two plain lines under it. Then you notice that a patch of sky is empty, and that the stars around it are in the wrong places.

- **You only see it by what it bends.** Every star is drawn through the point-mass gravitational lens equation, so nothing lands inside the ring, stars crowd and brighten at its edge, and faint second images appear on the far side.
- **It follows you.** It drifts toward your pointer or your touch, slowly, and grows the longer you stay.
- **It bends the page.** When it passes behind the broken address, the letters are pushed apart by the same equation.
- **It eats.** Every few seconds a star near it goes out, and the star count in the corner is corrected.
- **Small things.** The note in the corner changes from "Nothing is here" to "Something is here". Leave the tab and its title changes. Each missing address is its own universe, with its own number and its own sky.

## Still a helpful 404

- Missing routes are served `404.html` by GitHub Pages with **HTTP status 404**.
- Plain words: "404. There is no page at /x."
- The nearest page that still exists, found by matching the broken address against `sitemap.xml` (word overlap plus a Damerau-Levenshtein edit script), with the letters you got wrong underlined. And a Home link.
- The sky is one canvas, hidden from assistive tech. Everything a visitor needs is real text and real links, reachable by keyboard.
- `prefers-reduced-motion`: a single still frame, nothing moves.
- No sound, no trackers, no cookies, no dependencies, no build step. One HTML file.
- Works without JavaScript (plain links) and offline (a small service worker).

## Run it locally

The site expects to live under `/onion404/`, as on GitHub Pages:

```sh
mkdir -p /tmp/site && ln -s "$PWD" /tmp/site/onion404
cd /tmp/site && python3 -m http.server 8000
# open http://localhost:8000/onion404/404.html
```

## Files

| File | What it is |
|---|---|
| `404.html` | The whole page: styles, star field, lens, matcher. |
| `index.html` and folders | A few real pages so there is something to be lost from. |
| `sitemap.xml` | What the 404 page matches broken addresses against. |
| `sw.js` | Offline fallback. |

## AI assistance

Built with Claude (Anthropic) as a coding and brainstorming assistant. It helped develop the concept across several rejected directions and wrote the code and copy under my direction.

## Credits

Fonts via Google Fonts, SIL Open Font License: EB Garamond, IBM Plex Mono. Built by [oniondas](https://github.com/oniondas). MIT licence.
