import { getStore } from "@netlify/blobs";
import { QUESTIONS, TIME_LIMIT } from "./questions.mjs";

export const config = { path: "/api/*" };

const hostKey = () => (globalThis.Netlify?.env?.get("HOST_KEY") || process.env.HOST_KEY || "santa");
const store = () => getStore({ name: "xmas-quiz", consistency: "strong" });
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

const newGame = () => ({ gameId: Date.now().toString(36), phase: "lobby", q: -1, startedAt: 0, endsAt: 0, revealed: false });
const getGame = async (s) => (await s.get("game", { type: "json" })) || newGame();

function points(qi, a) {
  if (!a || qi < 0 || qi >= QUESTIONS.length) return 0;
  const q = QUESTIONS[qi];
  if (a.c !== q.answer) return 0;
  const f = Math.min(a.t, TIME_LIMIT * 1000) / (TIME_LIMIT * 1000);
  return Math.round((500 + 500 * (1 - f)) * (q.mult || 1));
}

function scoreOf(player, upTo) {
  let total = 0;
  for (let i = 0; i <= upTo; i++) total += points(i, player.answers?.[i]);
  return total;
}

function effective(g) {
  const now = Date.now();
  let phase = g.phase;
  if (phase === "question" && (g.revealed || now >= g.endsAt)) phase = "reveal";
  const scoredUpTo = phase === "final" ? QUESTIONS.length - 1 : phase === "reveal" ? g.q : g.q - 1;
  return { phase, now, scoredUpTo };
}

async function allPlayers(s) {
  const { blobs } = await s.list({ prefix: "p/" });
  const list = await Promise.all(blobs.map((b) => s.get(b.key, { type: "json" })));
  return list.filter(Boolean);
}

export default async (req) => {
  const url = new URL(req.url);
  const route = url.pathname.replace(/^\/api\/?/, "").replace(/\/$/, "");
  const s = store();

  try {
    // ---------- public state (light: 1-2 reads) ----------
    if (route === "state" && req.method === "GET") {
      const g = await getGame(s);
      const { phase, now, scoredUpTo } = effective(g);
      const out = { gameId: g.gameId, phase, q: g.q, total: QUESTIONS.length, now, startedAt: g.startedAt, endsAt: g.endsAt, limit: TIME_LIMIT };
      if (g.q >= 0 && (phase === "question" || phase === "reveal")) {
        const q = QUESTIONS[g.q];
        out.question = { text: q.text, options: q.options, double: !!q.mult };
        if (phase === "reveal") { out.correct = q.answer; out.fact = q.fact; }
      }
      const pid = url.searchParams.get("pid");
      if (pid) {
        const p = await s.get(`p/${pid}`, { type: "json" });
        if (p) {
          const a = g.q >= 0 ? p.answers?.[g.q] : null;
          out.me = {
            name: p.name,
            answer: a ? a.c : null,
            score: scoreOf(p, scoredUpTo),
            gain: phase === "reveal" ? points(g.q, a) : 0,
          };
        } else out.me = null;
      }
      return json(out);
    }

    // ---------- leaderboard / roster (heavier) ----------
    if (route === "board" && req.method === "GET") {
      const g = await getGame(s);
      const { phase, scoredUpTo } = effective(g);
      const players = await allPlayers(s);
      const rows = players.map((p) => {
        const a = g.q >= 0 ? p.answers?.[g.q] : null;
        return {
          id: p.id, name: p.name,
          score: scoreOf(p, scoredUpTo),
          answered: !!a,
          gain: phase === "reveal" ? points(g.q, a) : 0,
        };
      });
      rows.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
      let rank = 0, prev = null;
      rows.forEach((r, i) => { if (r.score !== prev) { rank = i + 1; prev = r.score; } r.rank = rank; });
      const out = { phase, players: rows };
      if (phase === "reveal" && g.q >= 0) {
        const dist = [0, 0, 0, 0];
        players.forEach((p) => { const a = p.answers?.[g.q]; if (a) dist[a.c]++; });
        out.dist = dist;
      }
      return json(out);
    }

    // ---------- join ----------
    if (route === "join" && req.method === "POST") {
      const body = await req.json();
      let name = String(body.name || "").trim().slice(0, 20);
      if (!name) return json({ error: "Name required" }, 400);
      if (body.pid) {
        const existing = await s.get(`p/${body.pid}`, { type: "json" });
        if (existing) { existing.name = name; await s.setJSON(`p/${existing.id}`, existing); return json({ pid: existing.id }); }
      }
      const players = await allPlayers(s);
      const taken = new Set(players.map((p) => p.name.toLowerCase()));
      let n = 2, base = name;
      while (taken.has(name.toLowerCase())) name = `${base} ${n++}`;
      const id = crypto.randomUUID().slice(0, 8);
      await s.setJSON(`p/${id}`, { id, name, answers: {} });
      return json({ pid: id });
    }

    // ---------- answer ----------
    if (route === "answer" && req.method === "POST") {
      const { pid, choice } = await req.json();
      const g = await getGame(s);
      const now = Date.now();
      if (g.phase !== "question" || g.revealed || now > g.endsAt + 1000) return json({ error: "closed" }, 409);
      const p = await s.get(`p/${pid}`, { type: "json" });
      if (!p) return json({ error: "unknown player" }, 404);
      if (!Number.isInteger(choice) || choice < 0 || choice > 3) return json({ error: "bad choice" }, 400);
      p.answers = p.answers || {};
      if (!p.answers[g.q]) {
        p.answers[g.q] = { c: choice, t: Math.max(0, now - g.startedAt) };
        await s.setJSON(`p/${pid}`, p);
      }
      return json({ ok: true, choice: p.answers[g.q].c });
    }

    // ---------- host controls ----------
    if (route === "host" && req.method === "POST") {
      const { key, action } = await req.json();
      if (key !== hostKey()) return json({ error: "bad key" }, 401);
      let g = await getGame(s);
      const now = Date.now();
      if (action === "check") return json({ ok: true });
      if (action === "next") {
        if (g.q + 1 < QUESTIONS.length) {
          g = { ...g, phase: "question", q: g.q + 1, startedAt: now, endsAt: now + TIME_LIMIT * 1000, revealed: false };
        } else g = { ...g, phase: "final", revealed: true };
      } else if (action === "reveal") {
        g.revealed = true;
      } else if (action === "reset") {
        const { blobs } = await s.list({ prefix: "p/" });
        await Promise.all(blobs.map((b) => s.delete(b.key)));
        g = newGame();
      } else return json({ error: "unknown action" }, 400);
      await s.setJSON("game", g);
      return json({ ok: true });
    }

    return json({ error: "not found" }, 404);
  } catch (e) {
    return json({ error: String(e?.message || e) }, 500);
  }
};
