// Form 404-B core: pure functions, no DOM. Shared by the page and the tests.

// FNV-1a, 32 bit. Stable across browsers and Node.
export function hash(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

// Small seeded PRNG so a dead page always says the same thing.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function normPath(path) {
  let p = String(path || "/");
  try { p = decodeURIComponent(p); } catch { /* keep raw */ }
  p = p.split(/[?#]/)[0].toLowerCase().replace(/\/{2,}/g, "/");
  if (p.length > 1) p = p.replace(/\/$/, "");
  return p || "/";
}

export function round1(x) { return Math.round(x * 10) / 10; }

const GENERIC = new Set(["blog", "post", "posts", "page", "pages", "news", "article", "articles", "index", "www", "en", "p"]);

export function tokens(path) {
  return normPath(path)
    .replace(/\.(html?|php|aspx?)$/, "")
    .split(/[\/\-_.+\s,]+/)
    .filter((t) => t && !/^\d+$/.test(t) || (t && t.length === 4 && /^(19|20)\d\d$/.test(t)));
}

// Damerau-Levenshtein (optimal string alignment) with the edit script,
// so the page can show exactly which letters went wrong.
export function editScript(a, b) {
  const n = a.length, m = b.length;
  const d = Array.from({ length: n + 1 }, (_, i) => {
    const r = new Array(m + 1).fill(0); r[0] = i; return r;
  });
  for (let j = 0; j <= m; j++) d[0][j] = j;
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const c = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  // walk back
  const ops = [];
  let i = n, j = m;
  while (i > 0 || j > 0) {
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] && d[i][j] === d[i - 2][j - 2] + 1) {
      ops.push({ op: "swap", a: a[i - 2] + a[i - 1], b: b[j - 2] + b[j - 1] }); i -= 2; j -= 2;
    } else if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) {
      ops.push(a[i - 1] === b[j - 1] ? { op: "keep", a: a[i - 1], b: b[j - 1] } : { op: "sub", a: a[i - 1], b: b[j - 1] });
      i--; j--;
    } else if (i > 0 && d[i][j] === d[i - 1][j] + 1) {
      ops.push({ op: "del", a: a[i - 1], b: "" }); i--;
    } else {
      ops.push({ op: "ins", a: "", b: b[j - 1] }); j--;
    }
  }
  ops.reverse();
  return { distance: d[n][m], ops };
}

export function similarity(a, b) {
  if (!a && !b) return 1;
  const { distance } = editScript(a, b);
  return 1 - distance / Math.max(a.length, b.length);
}

// Score one live page against the missing path. 0..1.
export function score(missing, live) {
  const mp = normPath(missing), lp = normPath(live);
  if (mp === lp) return 1;
  const mt = tokens(mp).filter((t) => !GENERIC.has(t)), lt = tokens(lp).filter((t) => !GENERIC.has(t));
  if (!mt.length || !lt.length) return 0;
  // each missing token finds its best partner
  let sum = 0;
  for (const t of mt) {
    let best = 0;
    for (const u of lt) {
      let s = similarity(t, u);
      if (s < 1 && (u.startsWith(t) || t.startsWith(u)) && Math.min(t.length, u.length) >= 3) s = Math.max(s, 0.8);
      best = Math.max(best, s);
    }
    sum += best >= 0.5 ? best : 0;
  }
  const cover = sum / mt.length;
  // penalise live pages with lots of words the visitor never typed
  const extra = Math.max(0, lt.length - mt.length) * 0.06;
  // whole-path similarity catches slug typos like /pricnig
  const whole = similarity(mp.replace(/\//g, ""), lp.replace(/\//g, ""));
  return Math.max(0, Math.min(1, Math.max(cover - extra, whole * 0.95)));
}

export function rank(missing, livePaths, limit = 4) {
  return livePaths
    .map((p) => ({ path: normPath(p), score: score(missing, p) }))
    .filter((r) => r.score >= 0.45 && r.path !== normPath(missing))
    .sort((a, b) => b.score - a.score || a.path.length - b.path.length)
    .slice(0, limit);
}

// What happened, in plain words. Used by the page and the certificate.
export function diagnose(missing, ranked) {
  const top = ranked[0];
  if (!top) return { cause: "never", label: "No live page sounds like this one." };
  const mp = normPath(missing), tp = top.path;
  const lastM = mp.split("/").pop(), lastT = tp.split("/").pop();
  const es = editScript(lastM, lastT);
  if (top.score >= 0.75 && es.distance > 0 && es.distance <= 3 && mp.split("/").length === tp.split("/").length) {
    return { cause: "typo", label: `Looks like a typo: ${es.distance} letter${es.distance > 1 ? "s" : ""} off.`, edits: es, from: lastM, to: lastT };
  }
  if (top.score >= 0.75) return { cause: "moved", label: "Probably moved to a new address." };
  return { cause: "faint", label: "Nothing certain. These pages are the closest signals." };
}

export function parseSitemap(xml, base = "") {
  const out = [];
  const re = /<loc>\s*([^<\s]+)\s*<\/loc>/gi;
  let m;
  while ((m = re.exec(xml))) {
    let p = m[1];
    try { p = new URL(p).pathname; } catch { /* already a path */ }
    if (base && p.startsWith(base)) p = "/" + p.slice(base.length).replace(/^\//, "");
    out.push(normPath(p));
  }
  return [...new Set(out)];
}

// Which branch of the multiverse a missing address belongs to. Stable per path.
export function branch(path) {
  return 1000000 + (hash("branch:" + normPath(path)) % 8999999);
}

// The Bureau's questions. Each traveller gets three, chosen by their address,
// so the form is the same for the same lost page and different for the next one.
export const QUESTIONS = [
  { q: "Did you arrive with the same number of shadows you left with?", a: ["Yes", "No", "I would rather not look"] },
  { q: "Are you bringing back anything that was not yours?", a: ["Nothing", "A feeling I can't name", "Someone else's name"] },
  { q: "How many moons were in the sky where you came from?", a: ["One", "None", "I didn't count them, they counted me"] },
  { q: "While you were here, did anything learn your name?", a: ["No", "Not that I noticed", "It already knew it"] },
  { q: "Describe the door you came through.", a: ["A link", "A typo", "It was open, and then it was not a door"] },
  { q: "Have you been to this page before, in any universe?", a: ["Never", "Once", "Every time I close my eyes"] },
  { q: "Is the version of you reading this the original?", a: ["Yes", "Probably", "Define original"] },
  { q: "Did you hear the humming?", a: ["No", "Faintly", "It's louder when I read this question"] },
  { q: "Declare any extra fingers, eyes or memories acquired in transit.", a: ["None", "One memory", "Do not open the box"] },
];

export function questionsFor(path, n = 3) {
  const r = rng(hash("q:" + normPath(path)));
  const pool = QUESTIONS.map((x, i) => i);
  const out = [];
  while (out.length < n && pool.length) out.push(QUESTIONS[pool.splice(Math.floor(r() * pool.length), 1)[0]]);
  return out;
}
