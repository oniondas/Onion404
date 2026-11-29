import { test } from "node:test";
import assert from "node:assert/strict";
import { tokens, editScript, rank, diagnose, parseSitemap, normPath, branch, questionsFor, QUESTIONS } from "../assets/core.js";

const LIVE = ["/", "/arrivals", "/departures", "/lost-property", "/the-bureau", "/lost-property/umbrellas-1931"];

test("tokens split slugs and keep years", () => {
  assert.deepEqual(tokens("/Lost-Property/1931_umbrellas.html"), ["lost", "property", "1931", "umbrellas"]);
  assert.deepEqual(tokens("/posts/123/hello"), ["posts", "hello"]);
});

test("edit script finds swaps, subs, inserts, deletes", () => {
  assert.equal(editScript("pricnig", "pricing").distance, 1);
  assert.ok(editScript("pricnig", "pricing").ops.some((o) => o.op === "swap"));
  assert.equal(editScript("departurs", "departures").distance, 1);
  assert.equal(editScript("arrivalss", "arrivals").distance, 1);
});

test("typos go to the right page", () => {
  assert.equal(rank("/departurs", LIVE)[0].path, "/departures");
  assert.equal(rank("/arivals", LIVE)[0].path, "/arrivals");
  assert.equal(rank("/lostproperty", LIVE)[0].path, "/lost-property");
  assert.equal(diagnose("/departurs", rank("/departurs", LIVE)).cause, "typo");
});

test("a moved page is found by its words", () => {
  assert.equal(rank("/blog/umbrellas", LIVE)[0].path, "/lost-property/umbrellas-1931");
});

test("nonsense finds nothing, honestly", () => {
  const r = rank("/qwzxv-plmok", LIVE);
  assert.equal(r.length, 0);
  assert.equal(diagnose("/qwzxv-plmok", r).cause, "never");
});

test("sitemap parse strips the project base", () => {
  const xml = `<urlset><url><loc>https://oniondas.github.io/onion404/</loc></url>
  <url><loc>https://oniondas.github.io/onion404/arrivals/</loc></url></urlset>`;
  assert.deepEqual(parseSitemap(xml, "/onion404"), ["/", "/arrivals"]);
});

test("branch and questions are stable per path and vary across paths", () => {
  assert.equal(branch("/x"), branch("/X/"));
  assert.ok(branch("/x") >= 1000000 && branch("/x") < 9999999);
  assert.deepEqual(questionsFor("/abc"), questionsFor("/abc"));
  assert.equal(new Set(questionsFor("/abc").map((q) => q.q)).size, 3);
  const seen = new Set(["/a", "/b", "/c", "/d", "/e", "/f"].map((p) => questionsFor(p)[0].q));
  assert.ok(seen.size > 2);
  assert.ok(QUESTIONS.every((q) => q.a.length === 3));
});

test("normPath", () => assert.equal(normPath("//A/B/?q=1"), "/a/b"));
