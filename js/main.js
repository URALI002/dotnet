/* Router, sidebar, global actions, search and boot. */
(function () {
  "use strict";
  const E = window.EVS, V = window.EVS_VIEWS;
  const { $, $$, esc, fmtDay, D, S, partColor, pct, md } = E;
  const strip = (t) => String(t).replace(/`/g, "");
  const openUnits = new Set();
  let route = { name: "home", arg: "" };

  const NAV = [
    ["home", "Home", '<path d="M3 11l9-8 9 8M5 10v10h14V10"/>'],
    ["roadmap", "Roadmap", '<path d="M4 6h16M4 12h16M4 18h10"/>'],
  ];
  const NAV2 = [
    ["projects", "Projects and files", '<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>'],
    ["drive", "Drive map", '<path d="M4 20h16M6 20l-2-8 4-8h8l4 8-2 8"/>'],
    ["setup", "Setup checklist", '<path d="M9 12l2 2 4-4M5 4h14v16H5z"/>'],
    ["practice", "Practice", '<path d="M4 17l6-6-3-3M12 19h8"/>'],
    ["interview", "Interview cards", '<path d="M4 5h16v11H9l-5 4z"/>'],
    ["glossary", "Glossary", '<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3z"/>'],
    ["assignments", "Assignments", '<path d="M6 3h9l4 4v14H6zM14 3v5h5"/>'],
    ["recordings", "Recordings", '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.5"/>'],
    ["capstone", "Capstone", '<path d="M12 3l9 5-9 5-9-5zM7 11v5c0 1.5 2.5 3 5 3s5-1.5 5-3v-5"/>'],
    ["about", "About and gaps", '<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/>'],
  ];
  const svg = (d) => `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;

  function parseHash() {
    const h = decodeURIComponent(location.hash.replace(/^#/, "")) || "home";
    let m;
    if ((m = h.match(/^lesson-(\d\d-\d\d)$/))) return { name: "lesson", arg: m[1] };
    if ((m = h.match(/^unit-(\d+)$/))) return { name: "unit", arg: m[1] };
    if ((m = h.match(/^project-([a-z0-9-]+)$/))) return { name: "project", arg: m[1] };
    return { name: h, arg: "" };
  }
  function activeKey() {
    if (route.name === "lesson") return "lesson-" + route.arg;
    if (route.name === "unit") return "unit-" + route.arg;
    return route.name === "project" ? "projects" : route.name;
  }

  function renderSide() {
    const side = $("#side"); if (!side || !D.meta) return;
    const act = activeKey();
    const activeUnit = route.name === "lesson" ? D.byId[route.arg].part : route.name === "unit" ? parseInt(route.arg, 10) : 0;
    if (activeUnit) openUnits.add(activeUnit);
    const link = ([k, l, ic]) => `<a class="nav-a ${act === k ? "on" : ""}" href="#${k}">${svg(ic)}${l}</a>`;
    side.innerHTML = `${NAV.map(link).join("")}<div class="nav-h">Parts and sessions</div>
      ${D.meta.parts.map((p) => {
        const ss = D.meta.sessions.filter((s) => s.part === p.id), dn = ss.filter((s) => S.done[s.id]).length;
        return `<details class="unit" data-unit="${p.id}" ${openUnits.has(p.id) ? "open" : ""}><summary><i class="dot" style="background:${partColor(p.id)}"></i>${p.id}. ${esc(p.unit)}<span class="u-count">${dn}/${ss.length}</span></summary>
          <a class="s-link ${act === "unit-" + p.id ? "on" : ""}" href="#unit-${p.id}"><span class="t"><i>Part overview</i></span></a>
          ${ss.map((s) => `<a class="s-link ${act === "lesson-" + s.id ? "on" : ""}" href="#lesson-${s.id}"><span class="d">${s.id}</span><span class="t">${esc(strip(s.unit))}</span><span class="tick ${S.done[s.id] ? "done" : ""}"></span></a>`).join("")}</details>`;
      }).join("")}
      <div class="nav-h">Tools and reference</div>${NAV2.map(link).join("")}`;
    $$("details.unit", side).forEach((d) => d.addEventListener("toggle", () => { const id = parseInt(d.dataset.unit, 10); if (d.open) openUnits.add(id); else openUnits.delete(id); }));
    const on = $(".s-link.on", side); if (on && on.scrollIntoView) { const r = on.getBoundingClientRect(), sr = side.getBoundingClientRect(); if (r.top < sr.top || r.bottom > sr.bottom) on.scrollIntoView({ block: "center" }); }
  }
  function renderTop() {
    const n = D.meta ? D.meta.sessions.length : 42, d = D.meta ? D.meta.sessions.filter((s) => S.done[s.id]).length : 0;
    $("#topProgress").innerHTML = `<div class="bar"><i style="width:${pct(d, n)}%"></i></div><span>${d}/${n}</span>`;
  }
  function applyTheme() {
    const root = document.documentElement;
    if (S.theme) root.setAttribute("data-theme", S.theme); else root.removeAttribute("data-theme");
    const dark = S.theme ? S.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    $("#themeBtn").innerHTML = dark
      ? '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'
      : '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M21 13A9 9 0 1111 3a7 7 0 0010 10z"/></svg>';
  }

  async function go() {
    route = parseHash();
    if (E.X) E.X.stop();
    $("#shell").classList.remove("menu-open");
    renderSide();
    const fn = V[route.name] || V.notfound;
    const main = $("#main"); main.onscroll = null;
    try { await fn(route.arg); }
    catch (e) { console.error(e); main.innerHTML = `<div class="page"><div class="callout bad"><p><b>This page could not load.</b> ${esc(e.message || e)}. Check your connection and reload.</p></div></div>`; }
    renderSide();
    document.title = route.name === "lesson" ? `${fmtDay(route.arg)} lesson · EVS full stack course` : "EVS full stack course";
  }
  async function rerender() {
    const m = $("#main"), top = m.scrollTop, fn = V[route.name] || V.notfound;
    await fn(route.arg); m.scrollTop = top; renderSide(); renderTop();
  }

  /* ---------- search ---------- */
  const SX = { chunks: null, building: null, sel: 0, items: [] };
  async function buildIndex() {
    if (SX.chunks) return;
    if (!SX.building) SX.building = (async () => {
      await E.loadAllParts();
      const ch = [];
      D.meta.sessions.forEach((s) => {
        const full = D.byId[s.id]; if (!full.sections) return;
        full.sections.forEach((sec) => {
          sec.md.split(/\n\s*\n/).forEach((para) => {
            const t = E.plain(para).replace(/\s+/g, " ").trim();
            if (t.length > 25) ch.push({ sid: s.id, title: sec.key === "extra" ? sec.title : sec.title.replace(/\s*\(.*$/, ""), text: t, low: t.toLowerCase() });
          });
        });
      });
      SX.chunks = ch;
    })();
    await SX.building;
  }
  function terms(q) { return q.toLowerCase().split(/\s+/).filter((x) => x.length > 1); }
  function mark(text, ts) {
    let out = esc(text);
    ts.forEach((t) => { out = out.replace(new RegExp("(" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig"), "<mark>$1</mark>"); });
    return out;
  }
  function snippet(text, ts) {
    const low = text.toLowerCase(); let i = -1;
    for (const t of ts) { const k = low.indexOf(t); if (k >= 0 && (i < 0 || k < i)) i = k; }
    const a = Math.max(0, i - 60), b = Math.min(text.length, i + 130);
    return (a > 0 ? "…" : "") + text.slice(a, b) + (b < text.length ? "…" : "");
  }
  async function runSearch(q) {
    const box = $("#qres");
    const ts = terms(q);
    if (!ts.length) { box.innerHTML = `<div class="r-h">Try</div>${["IFormFile", "dependency injection", "Include", "CORS", "signal", "migration"].map((x) => `<a class="r-it" href="#" data-act="q-try" data-q="${x}"><b>${x}</b></a>`).join("")}`; SX.items = []; return; }
    box.innerHTML = '<p class="muted" style="padding:12px">Searching…</p>';
    await buildIndex();
    if ($("#q").value !== q) return;
    const hits = [];
    SX.chunks.forEach((c) => { let sc = 0; for (const t of ts) { const k = c.low.indexOf(t); if (k < 0) return; sc += 1 + (c.title.toLowerCase().includes(t) ? 2 : 0) + (k < 60 ? 1 : 0); } hits.push([sc, c]); });
    hits.sort((a, b) => b[0] - a[0]);
    const seen = new Set(), lessons = [];
    for (const [, c] of hits) { const k = c.sid + c.title; if (seen.has(k)) continue; seen.add(k); lessons.push(c); if (lessons.length >= 12) break; }
    const files = [];
    D.meta.projects.forEach((p) => p.tree.forEach((n) => { const hay = (n.path + " " + n.purpose).toLowerCase(); if (ts.every((t) => hay.includes(t)) && (!n.dir || n.events.length)) files.push({ p, n }); }));
    const gl = D.meta.glossary.filter((g) => ts.every((t) => (g.term + " " + g.definition).toLowerCase().includes(t))).slice(0, 6);
    const items = [];
    let html = "";
    if (gl.length) { html += '<div class="r-h">Glossary</div>'; gl.forEach((g) => { items.push("#lesson-" + g.sid); html += `<a class="r-it" href="#lesson-${g.sid}"><b>${mark(strip(g.term).replace(/^Concept \d+:\s*/, ""), ts)}</b><span>${mark(snippet(E.plain(g.definition), ts), ts)}</span></a>`; }); }
    if (lessons.length) { html += '<div class="r-h">In the lessons</div>'; lessons.forEach((c) => { items.push("#lesson-" + c.sid); html += `<a class="r-it" href="#lesson-${c.sid}"><b>${fmtDay(c.sid)} · ${esc(c.title)}</b><span>${mark(snippet(c.text, ts), ts)}</span></a>`; }); }
    if (files.length) { html += '<div class="r-h">Files in projects</div>'; files.slice(0, 10).forEach(({ p, n }) => { items.push("#project-" + p.id); html += `<a class="r-it" href="#project-${p.id}" data-pick="${esc(p.id)}|${esc(n.path)}"><b class="mono" style="font-size:12.5px">${mark(n.path, ts)}</b><span>${esc(p.name)} · ${esc(n.purpose)}</span></a>`; }); }
    box.innerHTML = html || '<p class="muted" style="padding:14px">Nothing matches. Try a shorter word.</p>';
    SX.items = $$(".r-it", box); SX.sel = 0; if (SX.items[0]) SX.items[0].classList.add("sel");
  }
  function openSearch() { const o = $("#overlay"); o.hidden = false; const q = $("#q"); q.focus(); q.select(); if (!q.value) runSearch(""); buildIndex(); }
  function closeSearch() { $("#overlay").hidden = true; }

  /* ---------- actions ---------- */
  const A = {
    menu() { $("#shell").classList.toggle("menu-open"); },
    "menu-close"() { $("#shell").classList.remove("menu-open"); },
    search() { openSearch(); },
    "search-close"() { closeSearch(); },
    theme() { const dark = S.theme ? S.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches; S.theme = dark ? "light" : "dark"; E.persist(); applyTheme(); },
    "copy-code"(el) { const c = document.getElementById(el.dataset.target); if (c) E.copyText(c.textContent); },
    copy(el) { E.copyText(el.dataset.text); },
    jump(el, ev) { ev.preventDefault(); const t = document.getElementById(el.dataset.id); if (t) { const m = $("#main"); m.scrollTo({ top: t.getBoundingClientRect().top - m.getBoundingClientRect().top + m.scrollTop - 54, behavior: "smooth" }); } },
    done(el) { const sid = el.dataset.sid; E.set("done", sid, !S.done[sid]); E.toast(S.done[sid] ? "Marked done" : "Marked not done"); rerender(); },
    expand(el) { $$("details.concept").forEach((d) => (d.open = el.dataset.v === "1")); },
    "rm-part"(el) { V.roadmap.f.part = parseInt(el.dataset.v, 10); V.roadmap(); },
    "pr-part"(el) { V.practice.f.part = parseInt(el.dataset.v, 10); V.practice(); },
    "iv-part"(el) { const f = V.interview.f; f.part = parseInt(el.dataset.v, 10); f.i = 0; f.show = false; V.interview(); },
    "iv-mode"(el) { const f = V.interview.f; f.mode = el.dataset.v; f.show = false; V.interview(); },
    "card-show"() { V.interview.f.show = true; rerender(); },
    "card-next"() { const f = V.interview.f; f.i++; f.show = false; rerender(); },
    "card-prev"() { const f = V.interview.f; f.i = Math.max(0, f.i - 1); f.show = false; rerender(); },
    "card-know"(el) { const f = V.interview.f; f.show = false; f.i++; E.set("known", el.dataset.k, true); },
    "pick-ex"() {
      const open = D.meta.exercises.filter((e) => !S.ex[`${e.sid}#${e.n}`] && (!V.practice.f.part || e.part === V.practice.f.part));
      if (!open.length) return E.toast("Everything here is done");
      const e = open[Math.floor(Math.random() * open.length)]; const el = document.getElementById(`ex-${e.sid}-${e.n}`);
      if (el) { el.scrollIntoView({ block: "center", behavior: "smooth" }); el.style.outline = "2px solid var(--accent)"; setTimeout(() => (el.style.outline = ""), 2200); } else { V.practice.f.open = false; V.practice(); }
    },
    "dd-all"(el) { $$(".drive-day").forEach((d) => (d.open = el.dataset.v === "1")); },
    "as-tab"(el) { V.assignments.f = el.dataset.v; V.assignments(); },
    "ab-tab"(el) { V.about.f = el.dataset.v; V.about(); },
    "p-tab"(el) { E.X.setTab(el.dataset.p, el.dataset.v); },
    "x-step"(el) { E.X.step(el.dataset.p, parseInt(el.dataset.v, 10)); },
    "x-play"(el) { E.X.play(el.dataset.p); },
    "x-set"(el) { E.X.set(el.dataset.p, parseInt(el.dataset.v, 10)); },
    "x-all"(el) { E.X.all(el.dataset.p, el.dataset.v === "1"); },
    "tr-dir"(el) { E.X.dir(el.dataset.p, el.dataset.path, el.dataset.open === "1"); },
    "tr-file"(el) { E.X.file(el.dataset.p, el.dataset.path); },
    "open-project-for"(el, ev) { const p = E.X.forSession(el.dataset.sid); if (!p) return; ev.preventDefault(); E.X.ensure(p.id, el.dataset.sid); location.hash = "project-" + p.id; },
    "q-try"(el, ev) { ev.preventDefault(); const q = $("#q"); q.value = el.dataset.q; runSearch(q.value); },
  };
  const CHANGE = {
    ex(el) { const row = el.closest(".ex"); if (row) row.classList.toggle("done", el.checked); E.set("ex", el.dataset.k, el.checked); },
    known(el) { E.set("known", el.dataset.k, el.checked); },
    tool(el) { E.set("tool", el.dataset.k, el.checked); },
    step(el) { E.set("steps", el.dataset.k, el.checked); },
    "x-range"(el) { E.X.set(el.dataset.p, parseInt(el.value, 10)); },
  };
  document.addEventListener("click", (ev) => {
    const el = ev.target.closest("[data-act]");
    if (el && !(el.tagName === "INPUT" && (el.type === "checkbox" || el.type === "range"))) {
      const f = A[el.dataset.act]; if (f) { f(el, ev); return; }
    }
    const pick = ev.target.closest("[data-pick]");
    if (pick) { const [pid, path] = pick.dataset.pick.split("|"); closeSearch(); if (E.X) { E.X.pickPath = [pid, path]; } }
    const a = ev.target.closest("a[href^='#']");
    if (a && ev.target.closest("#overlay")) closeSearch();
    if (ev.target === $("#overlay")) closeSearch();
  });
  document.addEventListener("change", (ev) => { const el = ev.target.closest("[data-act]"); if (el && CHANGE[el.dataset.act]) CHANGE[el.dataset.act](el); });
  document.addEventListener("input", (ev) => { const el = ev.target; if (el.dataset && el.dataset.act === "x-range") CHANGE["x-range"](el); });
  document.addEventListener("keydown", (ev) => {
    const tag = (ev.target.tagName || "").toLowerCase();
    if (ev.key === "Escape") { closeSearch(); $("#shell").classList.remove("menu-open"); }
    if ((ev.key === "/" && tag !== "input" && tag !== "textarea") || ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === "k")) { ev.preventDefault(); openSearch(); }
    if (!$("#overlay").hidden && SX.items.length && (ev.key === "ArrowDown" || ev.key === "ArrowUp" || ev.key === "Enter")) {
      ev.preventDefault();
      if (ev.key === "Enter") { const it = SX.items[SX.sel]; if (it) { it.click(); location.hash = it.getAttribute("href").replace(/^#/, ""); closeSearch(); } return; }
      SX.items[SX.sel].classList.remove("sel"); SX.sel = (SX.sel + (ev.key === "ArrowDown" ? 1 : -1) + SX.items.length) % SX.items.length;
      SX.items[SX.sel].classList.add("sel"); SX.items[SX.sel].scrollIntoView({ block: "nearest" });
    }
  });
  let qt; $("#q").addEventListener("input", (e) => { clearTimeout(qt); qt = setTimeout(() => runSearch(e.target.value), 120); });
  window.addEventListener("hashchange", go);

  /* ---------- boot ---------- */
  async function boot() {
    E.loadLocal(); applyTheme();
    try { await E.loadMeta(); }
    catch (e) { $("#main").innerHTML = `<div class="page"><div class="callout bad"><p><b>The course data did not load.</b> ${esc(e.message)}. Reload the page.</p></div></div>`; return; }
    renderTop(); await go();
    E.listeners.add(() => { renderTop(); renderSide(); if (["home", "roadmap", "setup", "interview", "practice", "project"].includes(route.name)) rerender(); });
    E.connectRemote();
    setTimeout(() => E.loadAllParts().catch(() => {}), 1500);
    if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(() => ({ h: location.hash }));
  }
  boot();
})();
