# Form 404-B · Bureau of Misplaced Travellers

**A 404 page that is a customs desk between universes.** Built for the [404 Hackathon by haX.baby](https://hax.baby/hack404).

- Live site: https://oniondas.github.io/onion404/
- A broken link: https://oniondas.github.io/onion404/this-does-not-exist
- Others to try: [/departurs](https://oniondas.github.io/onion404/departurs) (typo), [/blog/umbrellas](https://oniondas.github.io/onion404/blog/umbrellas) (moved), [/the-door-in-the-wall](https://oniondas.github.io/onion404/the-door-in-the-wall) (never existed)

## The idea

Paperwork, meet cosmic horror. The page you asked for exists in another universe, just not this one. Before you can be returned, the Bureau of Misplaced Travellers needs you to fill in Form 404-B, in triplicate, while something very large watches from behind the paper.

1. **The clerk types your details.** Point of departure (the broken address), your universe of origin (a branch number worked out from that address) and your time of arrival.
2. **Intended destination.** The Bureau guesses where you meant to go by matching the broken address against every page in the site's `sitemap.xml`: word overlap, prefixes and a Damerau-Levenshtein edit script. Typos are marked as a clerical error, letter by letter. You can choose another destination from the list.
3. **Three questions,** chosen by the address, so each dead link gets a different form. ("Did you arrive with the same number of shadows you left with?")
4. **Sign.** Draw a signature or type your name.
5. **Stamp.** RETURN APPROVED thuds down, the eye closes, and the other universes' copies of your form drifting in the dark are stamped DENIED. You get a button to your destination and a yellow carbon copy to download.

Things to find: the eye follows you and blinks; touch it three times. Come back to the same dead link and the red pencil starts to notice. Your answers change what the Bureau says as it lets you go.

## Required checks

- Missing routes are served `404.html` by GitHub Pages with **HTTP status 404**. The only console message on a missing route is the browser's own note about that 404 document.
- Plain words at the top of every 404: "There is no page at /x on this site", with a **Return to the home universe** link. It's the first focusable thing on the page and works from a fresh tab.
- Real form controls: a native select, radio buttons and a text input for the signature, so the whole form works with the keyboard and screen readers. The eye and the drifting forms are decoration, hidden from assistive tech.
- `prefers-reduced-motion`: nothing types, blinks, drifts or slams; the form is simply filled in.
- Sound (typewriter keys, a low hum, the stamp) is generated in code and off until you turn it on.
- Without JavaScript you get plain links home.
- A service worker keeps the page so a missing route still gets the Bureau offline.
- No trackers, no cookies, no build step. Visit counts stay in that browser's `localStorage`.
- axe-core: no WCAG 2 A/AA or best-practice violations on the 404 and content pages.

## Run it locally

No dependencies. The site expects to live under `/onion404/`, as on GitHub Pages:

```sh
mkdir -p /tmp/site && ln -s "$PWD" /tmp/site/onion404
cd /tmp/site && python3 -m http.server 8000
# open http://localhost:8000/onion404/404.html
```

(`python3 -m http.server` serves its own 404 page for missing routes, so open `404.html` directly, or use any server with a custom 404 page.)

Tests (Node 20+, no packages):

```sh
node --test tests/*.test.mjs
```

## How it's built

| File | What it does |
|---|---|
| `404.html` | The form, the eye (inline SVG) and the plain way home. |
| `assets/core.js` | Pure functions: path matching and typo edit script, diagnosis, sitemap parsing, branch number, question picking. Shared by the page and the tests. |
| `assets/form404.js` | Typewriter fill, eye tracking and blinking, ghost forms from other universes, signature pad, stamp, yellow copy, sound. |
| `assets/bureau.css` | Carbon-copy paper, void, stamp. |
| `sw.js` | Offline fallback. |
| `tests/core.test.mjs` | Unit tests for the matcher and the form logic. |

Cost per lost visitor: ₹0.00. Everything runs in the visitor's browser; the only request is the site's own sitemap.

## AI assistance

Built with Claude (Anthropic) as a coding and brainstorming assistant. It proposed concept directions, from which I chose this one and the cosmic-horror and multiverse seed, and it helped write and test the code and the form's copy.

## Credits

- Fonts via Google Fonts, SIL Open Font License: [IM Fell English](https://fonts.google.com/specimen/IM+Fell+English) (Igino Marini), [Courier Prime](https://fonts.google.com/specimen/Courier+Prime), [Homemade Apple](https://fonts.google.com/specimen/Homemade+Apple).
- Built by [oniondas](https://github.com/oniondas). MIT licence.
