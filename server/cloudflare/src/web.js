// The website: rankings, clans, profiles and map boards, one page that reads the
// same /api calls the consoles use.

const PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ProjectCadence</title>
<style>
  :root { --bg: #17151d; --panel: #221f2b; --row: #2b2836; --text: #eee; --dim: #9a96a8; --pink: #ff66aa; --blue: #66ccff; }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--bg); color: var(--text); font: 15px/1.5 system-ui, sans-serif; }
  header { background: var(--panel); padding: 14px 16px; display: flex; gap: 18px; align-items: center; flex-wrap: wrap; }
  header b { color: var(--pink); font-size: 18px; margin-right: 8px; }
  header a { color: var(--dim); text-decoration: none; }
  header a.on, header a:hover { color: var(--text); }
  main { max-width: 960px; margin: 0 auto; padding: 16px; }
  .modes { display: flex; gap: 14px; margin: 4px 0 14px; flex-wrap: wrap; }
  .modes a { color: var(--dim); text-decoration: none; padding-bottom: 3px; }
  .modes a.on { color: var(--text); border-bottom: 2px solid var(--pink); }
  table { width: 100%; border-collapse: separate; border-spacing: 0 4px; }
  td, th { padding: 8px 10px; text-align: left; white-space: nowrap; }
  th { color: var(--dim); font-weight: 500; font-size: 13px; }
  tr.r td { background: var(--row); }
  tr.r td:first-child { border-radius: 6px 0 0 6px; }
  tr.r td:last-child { border-radius: 0 6px 6px 0; }
  .num { text-align: right; }
  .wrap { overflow-x: auto; }
  a.u { color: var(--text); text-decoration: none; }
  a.u:hover { color: var(--blue); }
  .tag { color: var(--blue); margin-right: 6px; }
  .card { background: var(--panel); border-radius: 12px; padding: 18px; margin-bottom: 14px; }
  .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; }
  .stats div span { display: block; color: var(--dim); font-size: 13px; }
  .stats div b { font-size: 22px; }
  .muted { color: var(--dim); }
  form { display: flex; gap: 8px; margin-bottom: 14px; }
  input { flex: 1; background: var(--row); border: 0; color: var(--text); padding: 8px 10px; border-radius: 6px; min-width: 0; }
  button { background: var(--pink); border: 0; color: #fff; padding: 8px 14px; border-radius: 6px; cursor: pointer; font: inherit; }
  button.plain { background: var(--row); }
  form.col { flex-direction: column; max-width: 360px; }
  .err { color: #ff7777; min-height: 1.5em; }
  .doc h1, .doc h2, .doc h3 { margin: 18px 0 8px; }
  .doc h1:first-child { margin-top: 0; }
  .doc code { background: var(--row); padding: 1px 5px; border-radius: 4px; }
  .doc ul { padding-left: 22px; }
  .doc a { color: var(--blue); }
  textarea { width: 100%; min-height: 360px; background: var(--row); border: 0; color: var(--text); padding: 10px; border-radius: 6px; font: 14px/1.5 ui-monospace, monospace; }
  select { background: var(--row); border: 0; color: var(--text); padding: 8px 10px; border-radius: 6px; font: inherit; }
</style>
</head>
<body>
<header><b>ProjectCadence</b><a href="#/players">players</a><a href="#/clans">clans</a><a href="#/news">news</a><a href="#/wiki">wiki</a><a href="#/changelog">changelog</a><a href="#/account" id="acct" style="margin-left:auto">sign in</a></header>
<main id="app"></main>
<script>
const modes = ["osu!", "taiko", "catch", "mania"];
const app = document.getElementById("app");
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const fmt = (n) => Number(n || 0).toLocaleString("en");
const get = (p) => fetch(p).then((r) => r.json());

function modeTabs(base, mode) {
  return '<div class="modes">' + modes.map((m, i) => '<a class="' + (i == mode ? "on" : "") + '" href="' + base + "/" + i + '">' + m + "</a>").join("") + "</div>";
}

async function players(mode) {
  const d = await get("/api/users/top?mode=" + mode);
  app.innerHTML = '<form onsubmit="location.hash=\\'#/u/\\'+encodeURIComponent(this.q.value);return false"><input name="q" placeholder="find a player"></form>' +
    modeTabs("#/players", mode) + '<div class="wrap"><table><tr><th>#</th><th>player</th><th class="num">accuracy</th><th class="num">plays</th><th class="num">pp</th></tr>' +
    d.users.map((u) => '<tr class="r"><td>' + u.rank + '</td><td>' + (u.clan ? '<span class="tag">[' + esc(u.clan) + "]</span>" : "") +
      '<a class="u" href="#/u/' + encodeURIComponent(u.name) + "/" + mode + '">' + esc(u.name) + '</a></td><td class="num">' + (u.acc * 100).toFixed(2) +
      '%</td><td class="num">' + fmt(u.plays) + '</td><td class="num">' + fmt(u.pp) + "pp</td></tr>").join("") +
    "</table></div>" + (d.users.length ? "" : '<p class="muted">nobody has a ranked score here yet</p>');
}

async function clans(mode) {
  const d = await get("/api/clans/top?mode=" + mode);
  app.innerHTML = modeTabs("#/clans", mode) + '<div class="wrap"><table><tr><th>#</th><th>clan</th><th class="num">members</th><th class="num">pp</th></tr>' +
    d.clans.map((c) => '<tr class="r"><td>' + c.rank + '</td><td><span class="tag">[' + esc(c.tag) + "]</span>" + esc(c.name) +
      '</td><td class="num">' + c.members + '</td><td class="num">' + fmt(c.pp) + "pp</td></tr>").join("") + "</table></div>" +
    (d.clans.length ? "" : '<p class="muted">no clans yet</p>');
}

async function profile(name, mode) {
  const r = await fetch("/api/users/profile?name=" + encodeURIComponent(name) + "&mode=" + mode);
  if (!r.ok) { app.innerHTML = '<p class="muted">no player called ' + esc(name) + "</p>"; return; }
  const u = await r.json();
  app.innerHTML = '<div class="card"><h2 style="margin:0 0 4px">' + (u.clan ? '<span class="tag">[' + esc(u.clan) + "]</span>" : "") + esc(u.name) +
    '</h2><div class="muted">joined ' + new Date(u.joined).toLocaleDateString() + (u.restricted ? " · restricted" : "") + "</div></div>" +
    modeTabs("#/u/" + encodeURIComponent(u.name), mode) +
    '<div class="card stats"><div><span>rank</span><b>' + (u.rank ? "#" + fmt(u.rank) : "-") + "</b></div><div><span>pp</span><b>" + fmt(u.pp) +
    "</b></div><div><span>accuracy</span><b>" + (u.acc * 100).toFixed(2) + "%</b></div><div><span>play count</span><b>" + fmt(u.plays) +
    "</b></div><div><span>ranked score</span><b>" + fmt(u.ranked_score) + "</b></div><div><span>max combo</span><b>" + fmt(u.max_combo) + "</b></div></div>" +
    '<h3>best plays</h3><div class="wrap"><table>' + u.top.map((s) => '<tr class="r"><td>' + esc(s.title || (s.beatmap_id ? "beatmap " + s.beatmap_id : s.md5.slice(0, 10))) +
      '</td><td class="num">' + (s.acc * 100).toFixed(2) + '%</td><td class="num">' + fmt(s.max_combo) + 'x</td><td class="num">' + Math.round(s.pp) + "pp</td></tr>").join("") +
    "</table></div>";
}

/* signing in: the session lives in this browser, the same one the console would get */
const session = () => { try { return localStorage.getItem("session") || ""; } catch { return ""; } };
const setSession = (s) => { try { s ? localStorage.setItem("session", s) : localStorage.removeItem("session"); } catch {} };
const post = (p, body) => fetch(p, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })
  .then(async (r) => ({ ok: r.ok, ...(await r.json().catch(() => ({}))) }));

async function whoami() {
  const s = session();
  if (!s) return null;
  const r = await fetch("/api/account/me?session=" + encodeURIComponent(s));
  if (!r.ok) { setSession(""); return null; }
  return r.json();
}

async function header() {
  const me = await whoami();
  document.getElementById("acct").textContent = me ? me.name : "sign in";
}

async function account() {
  const me = await whoami();
  if (!me) {
    app.innerHTML = '<div class="card"><h3 style="margin-top:0">sign in</h3><form class="col" id="in"><input name="n" placeholder="name" autocomplete="username">' +
      '<input name="p" type="password" placeholder="password" autocomplete="current-password"><button>sign in</button><div class="err" id="ein"></div></form></div>' +
      '<div class="card"><h3 style="margin-top:0">make an account</h3><form class="col" id="up"><input name="n" placeholder="name (3-20 letters, digits, _ or -)" autocomplete="username">' +
      '<input name="p" type="password" placeholder="password (6+ characters)" autocomplete="new-password"><button>sign up</button><div class="err" id="eup"></div></form>' +
      '<p class="muted">Sign in with the same name and password in the game, under settings, ProjectCadence account.</p></div>';
    const go = (id, path, err) => (document.getElementById(id).onsubmit = async (e) => {
      e.preventDefault();
      const f = e.target;
      const r = await post(path, { name: f.n.value, password: f.p.value });
      if (!r.ok || !r.session) { document.getElementById(err).textContent = r.error || "that didn't work"; return; }
      setSession(r.session);
      header();
      account();
    });
    go("in", "/api/account/login", "ein");
    go("up", "/api/account/register", "eup");
    return;
  }
  let html = '<div class="card"><h2 style="margin:0 0 6px">' + (me.clan ? '<span class="tag">[' + esc(me.clan) + "]</span>" : "") + esc(me.name) + "</h2>" +
    '<div class="muted">' + (me.admin ? "admin" : "player") + (me.restricted ? " · restricted" : "") + "</div>" +
    '<p><a class="u" href="#/u/' + encodeURIComponent(me.name) + '">your profile</a></p><button class="plain" id="out">sign out</button></div>';
  if (me.admin) {
    html += '<div class="card"><h3 style="margin-top:0">admin</h3><form id="cmd"><input name="c" placeholder="!restrict name   !silence name 10   !approve name   !unrestrict name">' +
      '<button>run</button></form><div class="muted" id="said"></div><h3>scores waiting for a look</h3><div id="held" class="muted">loading...</div></div>' +
      '<div class="card"><h3 style="margin-top:0">write</h3><p><a class="u" href="#/edit/news">a news post</a> · <a class="u" href="#/edit/wiki">a wiki page</a> · ' +
      '<a class="u" href="#/edit/changelog">a changelog entry</a></p></div>' +
      '<div class="card"><h3 style="margin-top:0">problem reports <a class="u muted" href="#" id="rtoggle" style="font-size:13px">show closed</a></h3><div id="reports" class="muted">loading...</div></div>';
  }
  app.innerHTML = html;
  document.getElementById("out").onclick = () => { setSession(""); header(); account(); };
  if (!me.admin) return;
  const run = async (command) => {
    const r = await post("/api/admin", { session: session(), command });
    document.getElementById("said").textContent = r.said || r.error || "";
    held();
  };
  document.getElementById("cmd").onsubmit = (e) => { e.preventDefault(); run(e.target.c.value); e.target.c.value = ""; };
  const held = async () => {
    const d = await get("/api/admin/held?session=" + encodeURIComponent(session()));
    const box = document.getElementById("held");
    if (!d.scores || !d.scores.length) { box.textContent = "nothing waiting"; return; }
    box.innerHTML = '<div class="wrap"><table>' + d.scores.map((s) => '<tr class="r"><td>' + esc(s.name) + "</td><td>" + esc(s.title || s.md5.slice(0, 10)) +
      '</td><td class="num">' + Math.round(s.pp) + 'pp</td><td><button class="plain" data-n="' + esc(s.name) + '">approve their scores</button></td></tr>').join("") + "</table></div>";
    for (const b of box.querySelectorAll("button")) b.onclick = () => run("!approve " + b.dataset.n);
  };
  held();
  let showClosed = 0;
  const reports = async () => {
    const d = await get("/api/admin/reports?closed=" + showClosed + "&session=" + encodeURIComponent(session()));
    const box = document.getElementById("reports");
    if (!d.reports || !d.reports.length) { box.textContent = showClosed ? "no closed reports" : "nothing open"; return; }
    box.innerHTML = d.reports.map((r) => '<div class="card" style="background:var(--row);margin:6px 0;padding:10px"><b>#' + r.id + "</b> " +
      esc(r.player || "someone") + ' <span class="muted">' + esc(r.version) + " · " + new Date(r.created).toLocaleString() + (r.crashed ? " · crashed" : "") +
      '</span><div>' + esc(r.text) + '</div><button class="plain" data-open="' + r.id + '">read</button> <button class="plain" data-close="' + r.id + '">' +
      (showClosed ? "reopen" : "close") + '</button><pre style="white-space:pre-wrap;display:none;max-height:420px;overflow:auto;font-size:12px" id="rep' + r.id + '"></pre></div>').join("");
    for (const b of box.querySelectorAll("[data-open]")) b.onclick = async () => {
      const pre = document.getElementById("rep" + b.dataset.open);
      if (pre.style.display === "block") { pre.style.display = "none"; return; }
      const r = await get("/api/admin/report?id=" + b.dataset.open + "&session=" + encodeURIComponent(session()));
      const nl = String.fromCharCode(10);
      pre.textContent = ["what they said:", r.text, "", "about the console:", r.info, "", "this run's log:", r.log]
        .concat(r.prev_log ? ["", "the run before:", r.prev_log] : []).join(nl);
      pre.style.display = "block";
    };
    for (const b of box.querySelectorAll("[data-close]")) b.onclick = async () => {
      await post("/api/admin/report/close", { session: session(), id: Number(b.dataset.close), open: !!showClosed });
      reports();
    };
  };
  document.getElementById("rtoggle").onclick = (e) => { e.preventDefault(); showClosed = 1 - showClosed; e.target.textContent = showClosed ? "show open" : "show closed"; reports(); };
  reports();
}

/* written pages: news, the wiki and the changelog, in a small markdown */
const NL = String.fromCharCode(10);
const href = (h) => (h.startsWith("/wiki/") ? "#" + h : /^(https?:|#|\\/)/.test(h) ? h : "#");
function md(src) {
  const inline = (t) =>
    esc(t)
      .replace(/!\\[([^\\]]*)\\]\\(([^)\\s]+)\\)/g, (m, alt, src) => '<img alt="' + alt + '" src="' + href(src) + '" style="max-width:100%">')
      .replace(/\\[([^\\]]+)\\]\\(([^)\\s]+)\\)/g, (m, text, to) => '<a href="' + href(to) + '">' + text + "</a>")
      .replace(/\\*\\*([^*]+)\\*\\*/g, "<b>$1</b>")
      .replace(/\\*([^*]+)\\*/g, "<i>$1</i>")
      .replace(/\\x60([^\\x60]+)\\x60/g, "<code>$1</code>");
  let out = "", para = [], list = false;
  const flush = () => {
    if (para.length) out += "<p>" + inline(para.join(" ")) + "</p>";
    para = [];
    if (list) out += "</ul>";
    list = false;
  };
  for (const raw of String(src || "").split(NL)) {
    const l = raw.trimEnd();
    const h = /^(#{1,3})\\s+(.*)/.exec(l);
    const li = /^\\s*[-*]\\s+(.*)/.exec(l);
    if (h) { flush(); out += "<h" + (h[1].length + 1) + ">" + inline(h[2]) + "</h" + (h[1].length + 1) + ">"; }
    else if (li) { if (para.length) flush(); if (!list) out += "<ul>"; list = true; out += "<li>" + inline(li[1]) + "</li>"; }
    else if (!l.trim()) flush();
    else { if (list) flush(); para.push(l.trim()); }
  }
  flush();
  return out;
}

const kindName = { news: "news", wiki: "wiki", changelog: "changelog" };

async function posts(kind) {
  const me = await whoami();
  const write = me && me.admin ? '<p><a class="u" href="#/edit/' + kind + '">write ' + (kind === "news" ? "a news post" : "an entry") + "</a></p>" : "";
  if (kind === "changelog") {
    const r = await fetch("/api/post?kind=changelog");
    const d = r.ok ? await r.json() : null;
    app.innerHTML = write + (d ? '<div class="card doc">' + md(d.body) + "</div>" : '<p class="muted">nothing in the changelog yet</p>');
    return;
  }
  const d = await get("/api/posts?kind=" + kind);
  app.innerHTML = write + (d.news_posts.length ? d.news_posts.map((p) =>
    '<a class="u" href="#/' + kind + "/" + encodeURIComponent(p.slug) + '"><div class="card"><h3 style="margin:0 0 4px">' + esc(p.title) +
    '</h3><div class="muted">' + esc(p.published_at) + " · " + esc(p.author) + "</div><div>" + esc(p.preview) + "</div></div></a>").join("")
    : '<p class="muted">no news yet</p>');
}

async function postPage(kind, slug) {
  const me = await whoami();
  const r = await fetch("/api/post?kind=" + kind + "&slug=" + encodeURIComponent(slug));
  const admin = me && me.admin;
  if (!r.ok) {
    app.innerHTML = '<p class="muted">no ' + kindName[kind] + " page called " + esc(slug) + " yet</p>" +
      (admin ? '<p><a class="u" href="#/edit/' + kind + "/" + encodeURIComponent(slug) + '">write it</a></p>' : "");
    return;
  }
  const p = await r.json();
  app.innerHTML = '<div class="card doc"><h1>' + esc(p.title) + '</h1><div class="muted">' + esc(p.author) + " · " +
    new Date(p.created).toLocaleDateString() + (p.updated > p.created + 60000 ? " · edited " + new Date(p.updated).toLocaleDateString() : "") +
    "</div>" + md(p.body) + "</div>" +
    (admin ? '<p><a class="u" href="#/edit/' + kind + "/" + encodeURIComponent(p.slug) + '">edit</a> · <a class="u" href="#" id="del">delete</a></p>' : "") +
    (kind === "wiki" && slug !== "main" ? '<p><a class="u" href="#/wiki">wiki main page</a></p>' : "");
  const del = document.getElementById("del");
  if (del) del.onclick = async (e) => {
    e.preventDefault();
    if (!confirm("delete " + p.title + "?")) return;
    await post("/api/admin/post/delete", { session: session(), kind, slug: p.slug });
    location.hash = "#/" + kind;
  };
}

async function editor(kind, slug) {
  const me = await whoami();
  if (!me || !me.admin) { app.innerHTML = '<p class="muted">only admins can write here</p>'; return; }
  let p = { title: "", slug: slug || "", body: "" };
  if (slug) {
    const r = await fetch("/api/post?kind=" + kind + "&slug=" + encodeURIComponent(slug));
    if (r.ok) p = await r.json();
  }
  app.innerHTML = '<div class="card"><form class="col" id="ed" style="max-width:none">' +
    '<select name="k">' + Object.keys(kindName).map((k) => '<option value="' + k + '"' + (k === kind ? " selected" : "") + ">" + k + "</option>").join("") + "</select>" +
    '<input name="t" placeholder="title" value="' + esc(p.title) + '">' +
    '<input name="s" placeholder="address (made from the title if empty; the wiki front page is main)" value="' + esc(p.slug) + '">' +
    '<textarea name="b" placeholder="# headings, **bold**, *italic*, - lists, [text](https://link) and [other page](/wiki/page_name)">' + esc(p.body) + "</textarea>" +
    '<div><button>publish</button> <button class="plain" type="button" id="pv">preview</button></div><div class="err" id="eed"></div></form></div><div class="card doc" id="prev" style="display:none"></div>';
  const f = document.getElementById("ed");
  document.getElementById("pv").onclick = () => {
    const box = document.getElementById("prev");
    box.innerHTML = "<h1>" + esc(f.t.value) + "</h1>" + md(f.b.value);
    box.style.display = "block";
  };
  f.onsubmit = async (e) => {
    e.preventDefault();
    const r = await post("/api/admin/post", { session: session(), kind: f.k.value, slug: f.s.value, title: f.t.value, body: f.b.value });
    if (!r.ok) { document.getElementById("eed").textContent = r.error || "that didn't save"; return; }
    location.hash = r.kind === "changelog" ? "#/changelog" : "#/" + r.kind + "/" + encodeURIComponent(r.slug);
  };
}

/* a stream overlay for OBS: #/overlay/<room id>, transparent, refreshes itself */
let overlayTimer = 0;
async function overlay(id) {
  document.body.style.background = "transparent";
  document.querySelector("header").style.display = "none";
  const draw = async () => {
    const r = await fetch("/api/roomview?id=" + id).then((r) => r.json()).catch(() => ({}));
    if (!r.room) { app.innerHTML = '<p class="muted">room ' + esc(id) + " isn't open</p>"; return; }
    const m = [...r.room.members].sort((a, b) => b.score - a.score);
    const teams = r.room.teams;
    const total = [0, 0];
    for (const x of m) total[x.team] += x.score;
    app.innerHTML = '<div class="card" style="background:rgba(20,18,28,.85)"><b>' + esc(r.room.name) + "</b>" +
      (r.room.map ? '<div class="muted">' + esc(r.room.map.title) + "</div>" : "") +
      (teams ? '<div style="margin:8px 0"><span style="color:#ff6677">red ' + fmt(total[0]) + '</span> · <span style="color:#66aaff">blue ' + fmt(total[1]) + "</span></div>" : "") +
      "<table>" + m.map((x, i) => '<tr class="r"><td>' + (i + 1) + "</td><td" + (teams ? ' style="color:' + (x.team ? "#66aaff" : "#ff6677") + '"' : "") + ">" + esc(x.name) +
        '</td><td class="num">' + fmt(x.score) + '</td><td class="num">' + (x.acc * 100).toFixed(2) + '%</td><td class="num">' + x.combo + "x</td></tr>").join("") +
      "</table></div>";
  };
  clearInterval(overlayTimer);
  overlayTimer = setInterval(draw, 1000);
  draw();
}

function route() {
  clearInterval(overlayTimer);
  const [, page, a, b] = location.hash.split("/");
  for (const l of document.querySelectorAll("header a")) l.className = l.getAttribute("href") === "#/" + (page || "players") ? "on" : "";
  if (page === "overlay" && a) return overlay(Number(a));
  if (page === "account") return account();
  if (page === "edit") return editor(a || "news", a && b ? decodeURIComponent(b) : "");
  if (page === "news" || page === "wiki") return a || page === "wiki" ? postPage(page, a ? decodeURIComponent(a) : "main") : posts("news");
  if (page === "changelog") return posts("changelog");
  if (page === "u" && a) return profile(decodeURIComponent(a), Number(b) || 0);
  if (page === "clans") return clans(Number(a) || 0);
  return players(Number(a) || 0);
}
addEventListener("hashchange", route);
header();
route();
</script>
</body>
</html>`;

export function page() {
  return new Response(PAGE, { headers: { "content-type": "text/html; charset=utf-8" } });
}
