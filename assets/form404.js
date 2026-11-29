// Form 404-B. The Bureau of Misplaced Travellers processes you, then lets you go home.
// No dependencies. The only request it makes is the site's own sitemap.xml.
import { normPath, rank, diagnose, parseSitemap, branch, questionsFor, hash, rng } from "./core.js";

const $ = (s, r = document) => r.querySelector(s);
const BASE = (document.documentElement.dataset.base || "").replace(/\/$/, "");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
};
const sleep = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms));

const TITLES = {
  "/": "Home (the front desk)",
  "/arrivals": "Arrivals",
  "/departures": "Departures",
  "/lost-property": "Lost property",
  "/lost-property/umbrellas-1931": "Lost property: the umbrellas of 1931",
  "/the-bureau": "About the Bureau",
};
const titleFor = (p) => TITLES[p] || p.split("/").pop().replace(/[-_]+/g, " ").replace(/^\w/, (c) => c.toUpperCase());
const href = (p) => BASE + (p === "/" ? "/" : p + "/");

async function livePaths() {
  try {
    const r = await fetch(BASE + "/sitemap.xml");
    if (!r.ok) throw new Error(String(r.status));
    const list = parseSitemap(await r.text(), BASE);
    return list.length ? list : Object.keys(TITLES);
  } catch { return Object.keys(TITLES); }
}

// ── sound: off until asked for ───────────
const sound = {
  ctx: null, on: false, hum: null,
  start() {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    if (!this.ctx) {
      const ctx = (this.ctx = new C());
      this.hum = ctx.createGain(); this.hum.gain.value = 0; this.hum.connect(ctx.destination);
      for (const [f, d] of [[55, 0], [55.7, 0], [82.4, 0.3]]) {
        const o = ctx.createOscillator(); o.type = "sine"; o.frequency.value = f;
        const g = ctx.createGain(); g.gain.value = d ? 0.25 : 0.5;
        o.connect(g).connect(this.hum); o.start();
      }
    }
    this.ctx.resume(); this.on = true;
    this.hum.gain.setTargetAtTime(0.05, this.ctx.currentTime, 1.2);
  },
  stop() { if (this.ctx) { this.hum.gain.setTargetAtTime(0, this.ctx.currentTime, 0.2); setTimeout(() => this.ctx.suspend(), 400); } this.on = false; },
  burst(dur, freq, vol, q = 1) {
    if (!this.on || !this.ctx) return;
    const ctx = this.ctx, n = Math.floor(ctx.sampleRate * dur);
    const b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    const s = ctx.createBufferSource(); s.buffer = b;
    const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); g.gain.value = vol;
    s.connect(f).connect(g).connect(ctx.destination); s.start();
  },
  key() { this.burst(0.03, 2400 + Math.random() * 800, 0.35, 2); },
  thud() {
    this.burst(0.25, 120, 1.4, 0.7);
    if (!this.on || !this.ctx) return;
    const ctx = this.ctx, o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(90, ctx.currentTime); o.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.25);
    g.gain.setValueAtTime(0.4, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.32);
  },
};
const soundBtn = $("#sound");
soundBtn?.addEventListener("click", () => {
  sound.on ? sound.stop() : sound.start();
  soundBtn.textContent = sound.on ? "Sound: on" : "Sound: off";
  soundBtn.setAttribute("aria-pressed", String(sound.on));
});

// ── the eye ──────────────────────────────
function eye() {
  const svg = $("#eye");
  if (!svg) return null;
  const striae = $("#striae"), veins = $("#veins"), iris = $("#iris-g"), lid = $("#lid-shape"), lidLine = $("#lid-line");
  let s = "";
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2 + Math.sin(i * 7.3) * 0.03, r1 = 40 + (i % 3) * 3, r2 = 92 - (i % 5) * 4;
    s += `<line x1="${300 + Math.cos(a) * r1}" y1="${150 + Math.sin(a) * r1}" x2="${300 + Math.cos(a) * r2}" y2="${150 + Math.sin(a) * r2}"/>`;
  }
  striae.innerHTML = s;
  const r = rng(404);
  let v = "";
  for (let i = 0; i < 14; i++) {
    const left = i % 2 === 0, x0 = left ? 20 + r() * 40 : 580 - r() * 40, y0 = 120 + r() * 60;
    let d = `M${x0} ${y0}`, x = x0, y = y0;
    for (let k = 0; k < 4; k++) { x += (left ? 1 : -1) * (20 + r() * 30); y += (r() - 0.5) * 40; d += ` L${x.toFixed(1)} ${y.toFixed(1)}`; }
    v += `<path d="${d}"/>`;
  }
  veins.innerHTML = v;

  // look at a point on the page
  let look = { x: 0, y: 0 };
  function lookAt(px, py) {
    const b = svg.getBoundingClientRect();
    const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
    const dx = px - cx, dy = py - cy, d = Math.hypot(dx, dy) || 1;
    const k = Math.min(1, d / 500);
    look = { x: (dx / d) * 95 * k, y: (dy / d) * 30 * k };
    iris.style.transform = `translate(${look.x}px, ${look.y}px)`;
  }
  if (!calm) {
    addEventListener("pointermove", (e) => lookAt(e.clientX, e.clientY), { passive: true });
    document.addEventListener("focusin", (e) => { const b = e.target.getBoundingClientRect?.(); if (b) lookAt(b.left + b.width / 2, b.top + b.height / 2); });
  }
  // lids: open = full almond, closed = a line
  const OPEN = "M10 150 Q300 -40 590 150 Q300 340 10 150 Z";
  const shut = (k) => `M10 150 Q300 ${(-40 + 190 * k).toFixed(1)} 590 150 Q300 ${(340 - 190 * k).toFixed(1)} 10 150 Z`;
  function setLid(k) { lid.setAttribute("d", k <= 0 ? OPEN : shut(k)); lidLine.setAttribute("d", `M10 150 Q300 ${(-40 + 190 * k).toFixed(1)} 590 150`); }
  async function blink() {
    if (calm) return;
    for (const k of [0.5, 0.9, 1, 0.6, 0.2, 0]) { setLid(k); await sleep(28); }
  }
  let closed = false;
  (function loop() { setTimeout(async () => { if (!closed && !document.hidden) await blink(); loop(); }, 2500 + Math.random() * 5000); })();
  return {
    blink, setLid,
    async close() { closed = true; for (let k = 0; k <= 1.0001; k += 0.08) { setLid(Math.min(1, k)); await sleep(30); } },
    dilate(r) { $("#pupil").setAttribute("r", r); },
    el: svg,
  };
}

// ── other universes: the same form, filled in by other versions of you ──
function mutate(path, seed) {
  const r = rng(seed);
  const chars = [...path];
  const swaps = { a: "а", e: "е", o: "о", c: "с", p: "р", x: "х" }; // look-alike letters from elsewhere
  const kind = Math.floor(r() * 4);
  if (kind === 0 && chars.length > 3) { const i = 1 + Math.floor(r() * (chars.length - 2)); [chars[i], chars[i + 1]] = [chars[i + 1], chars[i]]; }
  else if (kind === 1) for (let i = 0; i < chars.length; i++) { if (swaps[chars[i]] && r() < 0.5) chars[i] = swaps[chars[i]]; }
  else if (kind === 2) chars.reverse();
  else chars.splice(1 + Math.floor(r() * Math.max(1, chars.length - 1)), 0, "-again");
  return chars.join("");
}
function ghosts(path, br) {
  const box = $("#ghosts");
  if (!box || innerWidth < 760) return;
  const spots = [[2, 58, -8, 0.8], [30, 70, 6, 0.65], [55, 4, -14, 0.55], [78, 62, 9, 0.7], [44, 36, -3, 0.45], [88, 14, 16, 0.5]];
  box.innerHTML = spots.map(([x, y, rot, sc], i) => {
    const b = br + (i % 2 ? 1 : -1) * (1 + Math.floor(rng(br + i)() * 4000));
    return `<div class="ghost" data-depth="${sc}" style="left:${x}%;top:${y}%;transform:rotate(${rot}deg) scale(${sc})">
      FORM 404-B<b>POINT OF DEPARTURE</b>${esc(mutate(path, br + i))}<b>UNIVERSE OF ORIGIN</b>Branch ${b.toLocaleString("en-US")}<br><span class="gstamp">DENIED</span></div>`;
  }).join("");
  if (calm) return;
  const els = [...box.children];
  addEventListener("pointermove", (e) => {
    const dx = e.clientX / innerWidth - 0.5, dy = e.clientY / innerHeight - 0.5;
    els.forEach((g) => { const d = +g.dataset.depth; g.style.translate = `${-dx * 40 * d}px ${-dy * 30 * d}px`; });
  }, { passive: true });
}

// ── typewriter ───────────────────────────
async function typeInto(el, text) {
  el.textContent = "";
  if (calm) { el.textContent = text; return; }
  for (const ch of text) {
    const span = document.createElement("span");
    span.className = "c"; span.textContent = ch === " " ? " " : ch;
    span.style.transform = `translateY(${(Math.random() - 0.5) * 1.4}px)`;
    span.style.opacity = String(0.78 + Math.random() * 0.22);
    el.append(span);
    if (ch !== " ") sound.key();
    await sleep(22 + Math.random() * 30);
  }
  el.setAttribute("aria-label", text);
}

function typoMarkup(ops, side) {
  return ops.map((o) => {
    const ch = esc(o[side]);
    if (o.op === "keep") return ch;
    if (o.op === "swap") return `<span class="swap">${ch}</span>`;
    if (side === "a") return o.op === "ins" ? "" : `<del>${ch}</del>`;
    return o.op === "del" ? "" : `<ins>${ch}</ins>`;
  }).join("");
}

// ── signature pad ────────────────────────
function signaturePad() {
  const cv = $("#sig"), name = $("#sig-name"), box = cv.parentElement;
  const c = cv.getContext("2d");
  let drawing = false, drew = false, last = null;
  const pos = (e) => { const b = cv.getBoundingClientRect(); return { x: (e.clientX - b.left) * (cv.width / b.width), y: (e.clientY - b.top) * (cv.height / b.height) }; };
  cv.addEventListener("pointerdown", (e) => { drawing = true; drew = true; box.classList.add("signing"); last = pos(e); cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove", (e) => {
    if (!drawing) return;
    const p = pos(e);
    c.strokeStyle = "#13264d"; c.lineCap = "round"; c.lineWidth = 3 + Math.random() * 0.8;
    c.beginPath(); c.moveTo(last.x, last.y); c.lineTo(p.x, p.y); c.stroke(); last = p;
  });
  const end = () => { drawing = false; };
  cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
  name.addEventListener("input", () => box.classList.toggle("signing", drew || name.value.length > 0));
  // pointer users draw on the canvas; the input sits under it for keyboards and screen readers
  name.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" || !name.value) { /* let typing happen */ } });
  return { signed: () => drew || name.value.trim().length > 0, drew: () => drew, name: () => name.value.trim(), canvas: cv };
}

// ── the yellow copy you keep ─────────────
async function yellowCopy(d) {
  try { await document.fonts.ready; } catch { /* fine */ }
  const W = 1200, H = 760, cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const c = cv.getContext("2d");
  c.fillStyle = "#f4e27e"; c.fillRect(0, 0, W, H);
  const r = rng(hash(d.from));
  for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(80,60,0,${r() * 0.07})`; c.fillRect(r() * W, r() * H, 1.6, 1.6); }
  const ink = "#3a1a6b", type = "#13264d";
  c.fillStyle = ink; c.font = "22px 'IM Fell English SC', serif";
  c.fillText("Bureau of Misplaced Travellers · Interdimensional Customs", 60, 70);
  c.fillStyle = "#b0122c"; c.font = "700 26px 'Courier Prime', monospace"; c.textAlign = "right"; c.fillText("FORM 404-B · YELLOW COPY", W - 60, 70); c.textAlign = "left";
  c.fillStyle = "#1c0a35"; c.font = "56px 'IM Fell English', serif"; c.fillText("Declaration of a Traveller Who Arrived Nowhere", 60, 140);
  const rows = [["Point of departure", d.from], ["Universe of origin", d.branch], ["Time of arrival", d.time], ["Returned to", d.to], ...d.answers];
  let y = 200;
  for (const [k, v] of rows) {
    c.strokeStyle = "rgba(58,26,107,.6)"; c.beginPath(); c.moveTo(60, y - 30); c.lineTo(W - 60, y - 30); c.stroke();
    c.fillStyle = ink; c.font = "17px 'IM Fell English SC', serif"; c.fillText(fit(c, k, 330), 60, y);
    c.fillStyle = type; c.font = "700 22px 'Courier Prime', monospace"; c.fillText(fit(c, v, 740), 400, y);
    y += 50;
  }
  if (d.sig) { c.globalAlpha = 0.9; c.drawImage(d.sig, 380, y - 40, 560, 100); c.globalAlpha = 1; }
  else if (d.name) { c.fillStyle = type; c.font = "34px 'Homemade Apple', cursive"; c.fillText(fit(c, d.name, 600), 400, y + 30); }
  c.fillStyle = ink; c.font = "17px 'IM Fell English SC', serif"; c.fillText("Signature of traveller", 60, y + 30);
  // stamp
  c.save(); c.translate(960, 560); c.rotate(-0.24); c.globalAlpha = 0.85;
  c.strokeStyle = "#b0122c"; c.fillStyle = "#b0122c"; c.lineWidth = 6; c.strokeRect(-170, -70, 340, 140); c.lineWidth = 2; c.strokeRect(-158, -58, 316, 116);
  c.font = "52px 'IM Fell English SC', serif"; c.textAlign = "center"; c.fillText("Return", 0, -6); c.fillText("approved", 0, 42);
  c.restore();
  c.fillStyle = ink; c.font = "italic 18px 'IM Fell English', serif";
  c.fillText(d.note, 60, H - 40);
  return cv.toDataURL("image/png");
}
function fit(c, s, w) { s = String(s); if (c.measureText(s).width <= w) return s; while (s.length > 2 && c.measureText(s + "…").width > w) s = s.slice(0, -1); return s + "…"; }

// ── the 404 page ─────────────────────────
async function bureau() {
  const form = $("#form");
  if (!form) return;
  let raw = location.pathname;
  if (BASE && raw.startsWith(BASE)) raw = raw.slice(BASE.length) || "/";
  let shown = raw; try { shown = decodeURIComponent(raw); } catch { /* keep */ }
  shown = shown.slice(0, 90);
  const path = normPath(raw);
  const br = branch(path);
  $("#plain").innerHTML = `There is no page at <code>${esc(shown)}</code> on this site.`;

  const visits = store.get("b.visits", {});
  visits[path] = (visits[path] || 0) + 1;
  store.set("b.visits", visits);
  const n = visits[path];

  const E = eye();
  ghosts(shown, br);

  // destination: the Bureau's best guess, but the traveller decides
  const paths = await livePaths();
  const ranked = rank(path, paths, 3);
  const diag = diagnose(path, ranked);
  const sel = $("#to"), clerk = $("#clerk");
  const order = [...ranked.map((r) => r.path), ...paths.filter((p) => !ranked.some((r) => r.path === p))];
  if (!order.includes("/")) order.push("/");
  sel.innerHTML = order.map((p) => `<option value="${esc(p)}">${esc(p === "/" ? "/" : p)} · ${esc(titleFor(p))}</option>`).join("");
  sel.value = ranked[0]?.path || "/";
  if (diag.cause === "typo") clerk.innerHTML = `clerical error: you wrote ${typoMarkup(diag.edits.ops, "a")}, we corrected it to ${typoMarkup(diag.edits.ops, "b")}`;
  else if (diag.cause === "moved") clerk.textContent = "this page moved. forwarding address above";
  else if (diag.cause === "faint") clerk.textContent = "no exact record. nearest match above";
  else clerk.textContent = "no record of this page in any universe we can reach";

  // questions, chosen by your address
  const qs = questionsFor(path, 3);
  const qbox = $("#questions");
  const renderQ = (list) => list.map((q, i) => `
    <fieldset class="q"><legend>${esc(q.q)}</legend><div class="opts">
      ${q.a.map((a, j) => `<label><input type="radio" name="q${i}" value="${esc(a)}"${j === 0 && i === -1 ? " checked" : ""}> ${esc(a)}</label>`).join("")}
    </div></fieldset>`).join("");
  qbox.innerHTML = renderQ(qs);

  // the red pencil notices repeat visitors
  const pencil = $("#redpencil");
  if (n >= 2) {
    $("#f-crossings").hidden = false;
    pencil.hidden = false;
    pencil.textContent = n === 2 ? "Again?" : n === 3 ? "This one keeps coming back." : `Crossing no. ${n}. Watch this traveller.`;
  }

  // type the clerk's entries
  const now = new Date();
  const timeStr = now.toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  await sleep(300);
  await typeInto($("#v-from"), shown);
  await typeInto($("#v-branch"), `Branch ${br.toLocaleString("en-US")} (probably yours)`);
  await typeInto($("#v-time"), timeStr);
  if (n >= 2) await typeInto($("#v-cross"), String(n - 1));

  // touching the eye is noticed
  let pokes = 0;
  E?.el.addEventListener("click", async () => {
    pokes++;
    await E.blink();
    if (pokes === 3) {
      E.dilate(70);
      pencil.hidden = false;
      pencil.textContent = "It noticed you touching it.";
      qbox.insertAdjacentHTML("beforeend", renderQ([{ q: "Why did you touch it?", a: ["Curiosity", "Accident", "It asked me to"] }]).replace(/name="q0"/g, 'name="q3"'));
      $("#stamp-sub").textContent = "Seen by the Bureau";
    }
  });

  const pad = signaturePad();

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (document.body.classList.contains("stamped")) return;
    const to = sel.value || "/";
    if (!pad.signed()) {
      pencil.hidden = false;
      pencil.textContent = "Unsigned. Accepted anyway. We know who you are.";
    }
    document.body.classList.add("stamped");
    sound.thud();
    E?.close();
    const answers = [...qbox.querySelectorAll("fieldset")].map((fs) => [fs.querySelector("legend").textContent.slice(0, 40), fs.querySelector("input:checked")?.value || "(left blank)"]);
    const odd = answers.filter(([, a]) => /rather not|counted me|already knew|not a door|close my eyes|define|louder|do not open|asked me/i.test(a)).length;
    const out = $("#outcome"), go = $("#go");
    go.href = href(to);
    go.textContent = to === "/" ? "Go to the front desk →" : `Go to ${to} →`;
    $("#outcome-text").textContent = odd >= 2
      ? "Your return has been approved. Your answers have been forwarded to the department that does not sleep. Walk, do not run."
      : odd === 1 ? "Your return has been approved, with one note on your file. Mind the stairs on the way out."
      : "Your return has been approved. The other versions of you were not so lucky.";
    await sleep(500);
    out.hidden = false;
    go.focus({ preventScroll: true });
    out.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
    $("#dl").href = await yellowCopy({
      from: shown, branch: `Branch ${br.toLocaleString("en-US")}`, time: timeStr, to, answers,
      sig: pad.drew() ? pad.canvas : null, name: pad.name(), note: "Keep this copy. If you are ever lost again, show it to the eye.",
    });
  });
}

// ── home page: a short list of real broken links to try ──
bureau();

if ("serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker.register(BASE + "/sw.js", { scope: BASE + "/" }).catch(() => {});
}
