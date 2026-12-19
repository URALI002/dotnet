/* Views: each returns Promise<void> and writes into #main. */
(function () {
  "use strict";
  const E = window.EVS;
  const { $, $$, esc, fmtDay, fmtLong, md, mdInto, enhance, D, S, partColor, bar, ring, pct, plain } = E;
  const main = () => $("#main");
  const V = {};
  const ICON = {
    play: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>',
  };

  const sessions = () => D.meta.sessions;
  const doneCount = () => sessions().filter((s) => S.done[s.id]).length;
  const partOf = (pid) => D.meta.parts.find((p) => p.id === pid);
  const sLink = (s) => `<a href="#lesson-${s.id}">${fmtDay(s.id)}</a>`;
  const stripTicks = (t) => String(t).replace(/`/g, "");
  const tname = (t) => stripTicks(t).replace(/^Concept \d+:\s*/, "").replace(/^\d+[\).:]\s*/, "").trim();
  function page(html, cls) { main().innerHTML = `<div class="page ${cls || ""}">${html}</div>`; main().scrollTop = 0; enhance(main()); }
  function head(eyebrow, title, lead) {
    return `<div class="eyebrow">${esc(eyebrow)}</div><h1 class="h1">${esc(title)}</h1>${lead ? `<p class="lead">${lead}</p>` : ""}`;
  }
  function nextUp() { return sessions().find((s) => !S.done[s.id]) || null; }

  /* ---------- Home ---------- */
  V.home = async function () {
    const all = sessions(), done = doneCount(), p = pct(done, all.length);
    const ex = D.meta.exercises, exDone = ex.filter((e) => S.ex[`${e.sid}#${e.n}`]).length;
    const tools = D.meta.setup.tools, toolDone = tools.filter((t) => S.tool[t.n]).length;
    const nx = nextUp();
    const units = D.meta.parts.map((pt) => {
      const ss = all.filter((s) => s.part === pt.id), d = ss.filter((s) => S.done[s.id]).length;
      return `<a class="card unit-card" style="--c:${partColor(pt.id)}" href="#unit-${pt.id}">
        <div class="meta">PART ${pt.id} · ${fmtDay(ss[0].id)} to ${fmtDay(ss[ss.length - 1].id)} · ${ss.length} sessions</div>
        <h3>${esc(pt.unit)}</h3><div class="muted" style="font-size:13px;margin-bottom:10px">${esc(stripTicks(pt.title))}</div>${bar(d, ss.length)}
        <div class="meta" style="margin-top:6px">${d} of ${ss.length} done</div></a>`;
    }).join("");
    page(`
      <div class="hero">
        <div>
          <div class="eyebrow">EVS Learning · Lahore · 12 Apr to 21 Nov 2026</div>
          <h1 class="h1">From your first C# program to a secured full stack app</h1>
          <p class="lead" style="margin-bottom:14px">${all.length} dated sessions, ${D.meta.glossary.length} defined terms, ${ex.length} practice exercises and the real file history of ${D.meta.projects.length - 1} projects, in one place.</p>
          <div class="row">${nx ? `<a class="btn" href="#lesson-${nx.id}">${done ? "Continue with" : "Start with"} ${fmtDay(nx.id)}: ${esc(stripTicks(nx.unit)).slice(0, 44)}</a>` : `<span class="chip on">Every session done</span>`}
          <a class="btn ghost" href="#roadmap">See the roadmap</a></div>
        </div>
        ${ring(p, 112)}
      </div>
      <div class="grid c4" style="margin-top:16px">
        <div class="card tile flat"><b>${done}/${all.length}</b><span>sessions done</span></div>
        <div class="card tile flat"><b>${exDone}/${ex.length}</b><span>exercises done</span></div>
        <div class="card tile flat"><b>${toolDone}/${tools.length}</b><span>tools installed</span></div>
        <div class="card tile flat"><b>${Object.keys(S.known).length}/${D.meta.interview.length}</b><span>interview cards known</span></div>
      </div>
      <h2 class="sec-h">What you build, end to end</h2>
      <div class="flow">
        <div class="node"><b>Angular 22</b><span>components, forms, signals, router, guard</span></div><div class="arr">→</div>
        <div class="node"><b>HttpClient + interceptor</b><span>adds the JWT to each call</span></div><div class="arr">→</div>
        <div class="node"><b>Web API controllers</b><span>CORS, Swagger, [Authorize]</span></div><div class="arr">→</div>
        <div class="node"><b>Services + DTOs</b><span>interfaces, DI, ModalHalper</span></div><div class="arr">→</div>
        <div class="node"><b>EF Core</b><span>MyContext, migrations</span></div><div class="arr">→</div>
        <div class="node"><b>SQL Server</b><span>Tasker430</span></div>
      </div>
      <h2 class="sec-h">The nine parts</h2>
      <div class="grid c3">${units}</div>
      <h2 class="sec-h">Everything else in here</h2>
      <div class="grid c3">
        <a class="card flat" href="#projects"><b>Projects and file explorer</b><div class="muted" style="font-size:13.5px">Pick any session date and see exactly which files existed, which were new and which changed.</div></a>
        <a class="card flat" href="#setup"><b>Setup checklist</b><div class="muted" style="font-size:13.5px">Every tool, install command and version, in the order you need them.</div></a>
        <a class="card flat" href="#practice"><b>Practice</b><div class="muted" style="font-size:13.5px">${ex.length} exercises from easy to hard. Tick them off, or let it pick one for you.</div></a>
        <a class="card flat" href="#interview"><b>Interview cards</b><div class="muted" style="font-size:13.5px">${D.meta.interview.length} questions with flashcard mode.</div></a>
        <a class="card flat" href="#glossary"><b>Glossary</b><div class="muted" style="font-size:13.5px">${D.meta.glossary.length} terms, each with the session that teaches it.</div></a>
        <a class="card flat" href="#assignments"><b>Assignments and reviews</b><div class="muted" style="font-size:13.5px">Worked solutions for seven assignments, plus reviews of the zips you submitted.</div></a>
      </div>
      <h2 class="sec-h">Read this before you trust it</h2>
      <div class="callout"><p><b>Nothing here was compiled or run.</b> The content comes from reading your teacher's files in Google Drive. Program output is predicted from the code. Run each lab and trust your machine over this page.</p>
      <p>The files use <b>.NET 10</b> and <b>Angular 22.2</b>, not the brochure's .NET 9 and Angular 18. Some lab code has real bugs, and each lesson's "Honest notes" tab says where. <a href="#about">More on what could not be read</a>.</p></div>
    `, "mid");
  };

  /* ---------- Roadmap ---------- */
  V.roadmap = async function (arg) {
    const f = V.roadmap.f = V.roadmap.f || { part: 0, hide: false, q: "" };
    const parts = D.meta.parts;
    const rows = sessions().filter((s) => (!f.part || s.part === f.part) && (!f.hide || !S.done[s.id]) && (!f.q || (s.unit + " " + s.topics + " " + s.id).toLowerCase().includes(f.q.toLowerCase())));
    let lastMonth = "", body = "";
    rows.forEach((s) => {
      const m = s.id.split("-")[1];
      if (m !== lastMonth) { lastMonth = m; body += `<div class="month">${E.MONTH_LONG[parseInt(m, 10) - 1]}</div>`; }
      body += `<a class="tl" style="--c:${partColor(s.part)}" href="#lesson-${s.id}">
        <div class="day">${parseInt(s.id, 10)}<small>${s.weekday.slice(0, 3)}</small></div>
        <div><h3>${esc(stripTicks(s.unit))}</h3><p>${esc(s.topics)}</p></div>
        <div class="side-info"><span class="chip"><i class="sw" style="background:${partColor(s.part)}"></i>Part ${s.part}</span><span>${s.readMin} min read · ${s.nExercises} exercises</span>${S.done[s.id] ? '<span class="chip on">Done</span>' : ""}</div></a>`;
    });
    page(`${head("Roadmap", "All 42 sessions, in date order", "Saturdays and Sundays, with a few gaps. Colours match the unit. Click a row to open the lesson.")}
      <div class="row" style="margin-bottom:6px">
        <button class="chip ${!f.part ? "on" : ""}" data-act="rm-part" data-v="0">All parts</button>
        ${parts.map((p) => `<button class="chip ${f.part === p.id ? "on" : ""}" data-act="rm-part" data-v="${p.id}"><i class="sw" style="background:${partColor(p.id)}"></i>${p.id}. ${esc(p.unit)}</button>`).join("")}
      </div>
      <div class="row" style="margin:10px 0 4px"><input class="field" id="rmq" type="search" placeholder="Filter by topic" value="${esc(f.q)}"><label class="row" style="gap:6px"><input type="checkbox" class="chk" id="rmh" ${f.hide ? "checked" : ""}> Hide finished</label><span class="muted">${rows.length} sessions</span></div>
      ${body || '<p class="muted">Nothing matches that filter.</p>'}`, "mid");
    $("#rmq").addEventListener("input", (e) => { f.q = e.target.value; const pos = e.target.selectionStart; V.roadmap().then(() => { const i = $("#rmq"); i.focus(); i.setSelectionRange(pos, pos); }); });
    $("#rmh").addEventListener("change", (e) => { f.hide = e.target.checked; V.roadmap(); });
  };

  /* ---------- Unit ---------- */
  V.unit = async function (pid) {
    pid = parseInt(pid, 10);
    const pt = partOf(pid); if (!pt) return V.notfound();
    await E.loadPart(pid);
    const ss = sessions().filter((s) => s.part === pid);
    const full = D.parts[pid].part;
    const tabs = [["overview", "Overview"], ["tooling", "Tooling"], ["recap", "Recap"]].filter(([k]) => full[k]);
    const extras = full.extras.filter((x) => !/^Session 0/.test(x.title));
    page(`<div style="border-top:5px solid ${partColor(pid)};padding-top:14px">${head("Part " + pid, pt.unit, esc(stripTicks(pt.title)))}</div>
      <h2 class="sec-h">Sessions <small>${ss.filter((s) => S.done[s.id]).length}/${ss.length} done</small></h2>
      <div>${ss.map((s) => `<a class="tl" style="--c:${partColor(pid)}" href="#lesson-${s.id}"><div class="day">${parseInt(s.id, 10)}<small>${E.MONTHS[parseInt(s.id.split("-")[1], 10) - 1]}</small></div><div><h3>${esc(stripTicks(s.unit))}</h3><p>${esc(s.topics)}</p></div><div class="side-info">${S.done[s.id] ? '<span class="chip on">Done</span>' : `<span>${s.readMin} min</span>`}</div></a>`).join("")}</div>
      ${full.overview ? `<h2 class="sec-h">Overview</h2><div class="md" id="u-ov"></div>` : ""}
      ${full.tooling ? `<h2 class="sec-h">Tooling introduced in this part</h2><div class="md" id="u-tl"></div>` : ""}
      ${extras.map((x, i) => `<h2 class="sec-h">${esc(stripTicks(x.title))}</h2><div class="md" id="u-x${i}"></div>`).join("")}
      ${full.recap ? `<h2 class="sec-h">Recap</h2><div class="md" id="u-rc"></div>` : ""}`);
    if (full.overview) mdInto($("#u-ov"), full.overview);
    if (full.tooling) mdInto($("#u-tl"), full.tooling);
    extras.forEach((x, i) => mdInto($("#u-x" + i), x.md));
    if (full.recap) mdInto($("#u-rc"), full.recap);
  };

  /* ---------- Lesson ---------- */
  const SEC_LABEL = { snapshot: "Snapshot", new: "What is new", files: "Files", concepts: "Concepts", notes: "Honest notes", tools: "Tools and setup", practice: "Practice", connects: "Connects to", extra: "More" };
  V.lesson = async function (sid) {
    const meta = D.byId[sid]; if (!meta || meta.part == null) return V.notfound();
    await E.loadPart(meta.part);
    const s = D.byId[sid];
    const idx = D.ord[sid], prev = sessions()[idx - 1], next = sessions()[idx + 1];
    const rec = D.meta.recordings.find((r) => r.session.startsWith(sid));
    const secs = s.sections;
    const order = ["snapshot", "new", "concepts", "files", "notes", "tools", "practice", "extra", "connects"];
    const sorted = [];
    order.forEach((k) => secs.filter((x) => x.key === k).forEach((x) => sorted.push(x)));
    const navItems = [];
    const secHtml = sorted.map((x, i) => {
      const id = "sec-" + x.key + "-" + i;
      const label = x.key === "extra" ? stripTicks(x.title) : (x.key === "new" ? "What is new" : SEC_LABEL[x.key]);
      navItems.push([id, label]);
      if (x.key === "concepts") {
        return `<section id="${id}"><h2 class="sec-h">Concepts <small>${x.concepts.length} to learn</small>
          <span class="sp"></span><button class="btn ghost sm" data-act="expand" data-v="1">Open all</button><button class="btn ghost sm" data-act="expand" data-v="0">Close all</button></h2>
          ${x.intro ? `<div class="md" data-md="${i}i"></div>` : ""}
          ${x.concepts.map((c, j) => `<details class="concept" id="${id}-c${j}" ${j === 0 ? "open" : ""}><summary>${esc(stripTicks(c.title.replace(/^\d+[\).:]\s*/, "")))}</summary><div class="cbody md" data-md="${i}c${j}"></div></details>`).join("")}</section>`;
      }
      if (x.key === "practice") {
        const ex = x.exercises || [];
        return `<section id="${id}"><h2 class="sec-h">Practice <small>${ex.filter((e) => S.ex[sid + "#" + e.n]).length}/${ex.length} done, easy to hard</small></h2>
          ${ex.map((e) => `<div class="ex ${S.ex[sid + "#" + e.n] ? "done" : ""}"><input type="checkbox" class="chk" data-act="ex" data-k="${sid}#${e.n}" ${S.ex[sid + "#" + e.n] ? "checked" : ""} aria-label="Exercise ${e.n} done"><div><div class="num">Exercise ${e.n}</div><div class="md" data-md="${i}e${e.n}"></div></div></div>`).join("")}
          ${ex.length ? "" : `<div class="md" data-md="${i}"></div>`}</section>`;
      }
      return `<section id="${id}"><h2 class="sec-h">${esc(label)}</h2><div class="md" data-md="${i}"></div></section>`;
    }).join("");
    navItems.push(["sec-notes-mine", "My notes"]);
    const nav = navItems.map(([id, l], i) => `<a href="#" data-act="jump" data-id="${id}" class="${i ? "" : "on"}">${esc(l)}</a>`).join("");
    page(`<div class="lesson-head" style="border-top:5px solid ${partColor(s.part)};padding-top:14px">
        <div class="row"><span class="chip"><i class="sw" style="background:${partColor(s.part)}"></i>Part ${s.part}: ${esc(partOf(s.part).unit)}</span><span class="chip">${s.weekday}</span><span class="chip">${s.readMin} min read</span><span class="chip">${s.nConcepts} concepts</span>${rec ? `<a class="chip" href="#recordings" title="${esc(rec.file)}">Recording exists (${esc(rec.length)})</a>` : ""}</div>
        <h1 class="h1" style="margin-top:12px">${esc(fmtLong(sid))}: ${esc(stripTicks(s.unit))}</h1>
        <p class="lead" style="margin-bottom:12px">${esc(s.topics)}</p>
        <div class="row"><button class="btn ${S.done[sid] ? "ok" : ""}" data-act="done" data-sid="${sid}">${S.done[sid] ? "Marked done" : "Mark session done"}</button>
        <a class="btn ghost" href="#projects" data-act="open-project-for" data-sid="${sid}">See the project files</a></div>
      </div>
      <div class="sticky-nav" id="lnav">${nav}</div>
      <div class="lesson-grid"><div id="lbody">${secHtml}
        <section id="sec-notes-mine"><h2 class="sec-h">My notes</h2><textarea class="note-box" id="mynote" placeholder="Write what you want to remember about this session. It saves as you type.">${esc(S.notes[sid] || "")}</textarea></section>
        <div class="pager">${prev ? `<a href="#lesson-${prev.id}"><small>Previous</small>${fmtDay(prev.id)}: ${esc(stripTicks(prev.unit)).slice(0, 52)}</a>` : "<span></span>"}${next ? `<a href="#lesson-${next.id}"><small>Next</small>${fmtDay(next.id)}: ${esc(stripTicks(next.unit)).slice(0, 52)}</a>` : "<span></span>"}</div>
      </div><aside class="rail" id="rail"><h4>On this page</h4>${navItems.map(([id, l]) => `<a href="#" data-act="jump" data-id="${id}">${esc(l)}</a>`).join("")}</aside></div>`, "has-rail");
    // fill markdown
    sorted.forEach((x, i) => {
      const put = (key, src) => { const el = $(`[data-md="${key}"]`); if (el) { el.innerHTML = md(src); } };
      if (x.key === "concepts") { if (x.intro) put(i + "i", x.intro); x.concepts.forEach((c, j) => put(i + "c" + j, c.md)); }
      else if (x.key === "practice") { (x.exercises || []).forEach((e) => put(i + "e" + e.n, e.md)); if (!(x.exercises || []).length) put(String(i), x.md); }
      else put(String(i), x.md);
    });
    enhance(main());
    $("#mynote").addEventListener("input", (e) => E.setNote(sid, e.target.value));
    // scroll spy
    const links = $$("[data-act=jump]");
    const sections = navItems.map(([id]) => $("#" + id)).filter(Boolean);
    const root = main();
    const spy = () => {
      let cur = sections[0];
      sections.forEach((el) => { if (el.getBoundingClientRect().top - root.getBoundingClientRect().top < 90) cur = el; });
      links.forEach((a) => a.classList.toggle("on", cur && a.dataset.id === cur.id));
    };
    root.onscroll = spy; spy();
  };

  /* ---------- Practice ---------- */
  V.practice = async function () {
    await E.loadAllParts();
    const f = V.practice.f = V.practice.f || { part: 0, open: false };
    const all = D.meta.exercises;
    const list = all.filter((e) => (!f.part || e.part === f.part) && (!f.open || !S.ex[`${e.sid}#${e.n}`]));
    const done = all.filter((e) => S.ex[`${e.sid}#${e.n}`]).length;
    // collect markdown from loaded sessions
    const mdOf = (e) => { const s = D.byId[e.sid]; const sec = s.sections.find((x) => x.key === "practice"); const it = sec && sec.exercises.find((q) => q.n === e.n); return it ? it.md : ""; };
    let cur = "", out = "";
    list.forEach((e) => {
      if (e.sid !== cur) { cur = e.sid; const s = D.byId[e.sid]; out += `<div class="month" style="font-size:16px"><a href="#lesson-${e.sid}">${fmtDay(e.sid)}</a><span class="muted" style="font-size:13px;font-family:var(--body);font-weight:400">${esc(stripTicks(s.unit)).slice(0, 60)}</span></div>`; }
      const k = `${e.sid}#${e.n}`;
      out += `<div class="ex ${S.ex[k] ? "done" : ""}" id="ex-${e.sid}-${e.n}"><input type="checkbox" class="chk" data-act="ex" data-k="${k}" ${S.ex[k] ? "checked" : ""} aria-label="Exercise ${e.n} of ${e.sid} done"><div><div class="num">Exercise ${e.n} of ${e.total}</div><div class="md">${md(mdOf(e))}</div></div></div>`;
    });
    page(`${head("Practice", "Every exercise from every session", "Each session ends with four to eight tasks, ordered easy to hard. Type them out yourself, then tick them off.")}
      <div class="card flat" style="margin-bottom:14px"><div class="row"><b>${done} of ${all.length} done</b><span class="sp"></span><button class="btn" data-act="pick-ex">Pick one for me</button></div><div style="margin-top:8px">${bar(done, all.length)}</div></div>
      <div class="row" style="margin-bottom:8px"><button class="chip ${!f.part ? "on" : ""}" data-act="pr-part" data-v="0">All parts</button>${D.meta.parts.map((p) => `<button class="chip ${f.part === p.id ? "on" : ""}" data-act="pr-part" data-v="${p.id}"><i class="sw" style="background:${partColor(p.id)}"></i>${p.id}. ${esc(p.unit)}</button>`).join("")}
      <label class="row" style="gap:6px"><input type="checkbox" class="chk" id="pro" ${f.open ? "checked" : ""}> Only unfinished</label></div>
      ${out || '<p class="muted">Nothing left in this filter. Nice.</p>'}`, "mid");
    $("#pro").addEventListener("change", (e) => { f.open = e.target.checked; V.practice(); });
  };

  /* ---------- Interview ---------- */
  V.interview = async function () {
    await E.loadAllParts();
    const f = V.interview.f = V.interview.f || { part: 0, mode: "list", i: 0, show: false, hideKnown: false };
    const all = D.meta.interview.map((x, i) => Object.assign({ i, key: x.sid + ":" + x.term }, x));
    const list = all.filter((x) => (!f.part || x.part === f.part) && (!f.hideKnown || !S.known[x.key]));
    const known = all.filter((x) => S.known[x.key]).length;
    if (f.i >= list.length) f.i = 0;
    let bodyHtml = "";
    if (f.mode === "cards") {
      const c = list[f.i];
      bodyHtml = c ? `<div class="card flash"><div><div class="eyebrow">${fmtDay(c.sid)} · Part ${c.part} · card ${f.i + 1} of ${list.length}</div><h2 style="margin:12px 0 18px">${esc(tname(c.term))}</h2>
        ${f.show ? `<div class="md" style="text-align:left;max-width:60ch;margin:0 auto 16px">${md(c.q)}</div><div class="row" style="justify-content:center"><button class="btn ok" data-act="card-know" data-k="${esc(c.key)}">I knew it</button><button class="btn ghost" data-act="card-next">Ask me again later</button></div>` : `<p class="muted">What would an interviewer ask about this? Say your answer out loud first.</p><button class="btn" data-act="card-show">Show the questions</button>`}</div></div>
        <div class="row" style="justify-content:space-between;margin-top:10px"><button class="btn ghost sm" data-act="card-prev">Previous</button><a href="#lesson-${c.sid}">Open the lesson</a><button class="btn ghost sm" data-act="card-next">Next</button></div>` : '<p class="muted">No cards in this filter.</p>';
    } else {
      bodyHtml = list.map((c) => `<div class="card flat gl" style="margin-bottom:10px"><div class="row"><h3 style="flex:1">${esc(tname(c.term))}</h3><label class="row" style="gap:6px;font-size:13px"><input type="checkbox" class="chk" data-act="known" data-k="${esc(c.key)}" ${S.known[c.key] ? "checked" : ""}> Know it</label></div><div class="md">${md(c.q)}</div><div class="muted" style="font-size:12.5px;margin-top:6px"><a href="#lesson-${c.sid}">${fmtDay(c.sid)}</a> · Part ${c.part}</div></div>`).join("");
    }
    page(`${head("Interview prep", "Questions hiding inside each concept", "Every concept in the course ends with the questions an interviewer is likely to ask. Use cards to practise recall, or read them as a list.")}
      <div class="card flat" style="margin-bottom:14px"><div class="row"><b>${known} of ${all.length} known</b><span class="sp"></span><button class="chip ${f.mode === "list" ? "on" : ""}" data-act="iv-mode" data-v="list">List</button><button class="chip ${f.mode === "cards" ? "on" : ""}" data-act="iv-mode" data-v="cards">Flashcards</button></div><div style="margin-top:8px">${bar(known, all.length)}</div></div>
      <div class="row" style="margin-bottom:12px"><button class="chip ${!f.part ? "on" : ""}" data-act="iv-part" data-v="0">All parts</button>${D.meta.parts.map((p) => `<button class="chip ${f.part === p.id ? "on" : ""}" data-act="iv-part" data-v="${p.id}"><i class="sw" style="background:${partColor(p.id)}"></i>${p.id}. ${esc(p.unit)}</button>`).join("")}
      <label class="row" style="gap:6px"><input type="checkbox" class="chk" id="ivh" ${f.hideKnown ? "checked" : ""}> Hide known</label></div>
      ${bodyHtml}`, "mid");
    $("#ivh").addEventListener("change", (e) => { f.hideKnown = e.target.checked; f.i = 0; V.interview(); });
  };

  /* ---------- Glossary ---------- */
  V.glossary = async function () {
    const q = (V.glossary.q || "").toLowerCase();
    const items = D.meta.glossary.filter((g) => !q || (g.term + " " + g.definition).toLowerCase().includes(q)).sort((a, b) => tname(a.term).replace(/^\W+/, "").localeCompare(tname(b.term).replace(/^\W+/, ""), "en", { sensitivity: "base" }));
    const groups = {};
    items.forEach((g) => { const t = tname(g.term).replace(/^\W+/, ""); const L = (t[0] || "#").toUpperCase(); const k = /[A-Z]/.test(L) ? L : "#"; (groups[k] = groups[k] || []).push(g); });
    const letters = Object.keys(groups).sort();
    page(`${head("Glossary", "Every term the course defines", `${D.meta.glossary.length} concepts, each with its own definition and the session that teaches it.`)}
      <div class="row"><input class="field" id="glq" type="search" placeholder="Filter terms" value="${esc(V.glossary.q || "")}"><span class="muted">${items.length} terms</span></div>
      <div class="az">${letters.map((L) => `<a href="#" data-act="jump" data-id="gl-${L}">${L}</a>`).join("")}</div>
      ${letters.map((L) => `<div id="gl-${L}"><div class="month" style="font-size:18px">${L}</div><div class="grid c2">${groups[L].map((g) => `<div class="card flat gl"><h3>${esc(tname(g.term))}</h3><div class="md">${md(g.definition)}</div><div class="muted" style="font-size:12.5px;margin-top:8px"><a href="#lesson-${g.sid}">${fmtDay(g.sid)}</a> · Part ${g.part}</div></div>`).join("")}</div></div>`).join("") || '<p class="muted">No term matches.</p>'}`, "mid");
    $("#glq").addEventListener("input", (e) => { V.glossary.q = e.target.value; const pos = e.target.selectionStart; V.glossary().then(() => { const i = $("#glq"); i.focus(); i.setSelectionRange(pos, pos); }); });
  };

  /* ---------- Setup ---------- */
  V.setup = async function () {
    const su = D.meta.setup, tools = su.tools;
    const done = tools.filter((t) => S.tool[t.n]).length;
    const cmds = (cell) => {
      const found = [...String(cell).matchAll(/`([^`]+)`/g)].map((m) => m[1]);
      const text = String(cell).replace(/`[^`]+`/g, "").replace(/^[\s,;or]+|[\s,;]+$/g, "");
      return `${text ? `<div>${md(text).replace(/<\/?p>/g, "")}</div>` : ""}${found.map((c) => `<div class="cmd"><code>${esc(c)}</code><button type="button" data-act="copy" data-text="${esc(c)}">Copy</button></div>`).join("")}`;
    };
    const rows = tools.map((t) => `<div class="tool-row ${S.tool[t.n] ? "done" : ""}"><input type="checkbox" class="chk" data-act="tool" data-k="${t.n}" ${S.tool[t.n] ? "checked" : ""} aria-label="${esc(plain(t.tool))} installed"><div>
        <h3>${t.n}. ${md(t.tool).replace(/<\/?p>/g, "")}</h3>
        <div class="kv"><b>Needed from</b> ${esc(t.from_)}</div><div class="kv" style="margin-top:6px"><b>Install</b>${cmds(t.install)}</div><div class="kv"><b>Check it works</b> ${md(t.check).replace(/<\/?p>/g, "")}</div></div></div>`).join("");
    page(`${head("Setup", "Install once, in this order", `Versions and commands come from the real project files. Tick each tool as you go. ${done} of ${tools.length} done.`)}
      <div class="card flat" style="margin-bottom:16px">${bar(done, tools.length)}</div>
      <div class="callout info" style="margin-bottom:16px"><p>Visual Studio and SSMS are Windows only. On macOS or Linux use VS Code or Rider for C#, and run SQL Server in Docker (Part 3 has the command). Install ids below are common <span class="mono">winget</span> ids. Run <span class="mono">winget search</span> to confirm before you rely on one.</p></div>
      <h2 class="sec-h">Versions that matter</h2><div class="md" id="su-ver"></div>
      <h2 class="sec-h">Machine setup checklist</h2>${rows}
      ${su.other.map((o, i) => `<h2 class="sec-h">${esc(o.title.replace(/^\d+\.\s*/, ""))}</h2><div class="md" id="su-o${i}"></div>`).join("")}`, "mid");
    mdInto($("#su-ver"), su.versions.md);
    su.other.forEach((o, i) => mdInto($("#su-o" + i), o.md));
  };

  /* ---------- Drive browser ---------- */
  V.drive = async function () {
    await E.loadAllParts();
    const tableOf = (s) => { const x = s.sections.find((q) => q.key === "files"); return x ? x.md : ""; };
    const days = sessions().map((s) => {
      const n = (tableOf(D.byId[s.id]).match(/^\|/gm) || []).length - 2;
      return `<details class="drive-day" id="dd-${s.id}"><summary><span style="color:${partColor(s.part)}">■</span> ${s.id}-2026/ <span class="muted">${esc(stripTicks(s.unit)).slice(0, 52)}</span><span class="sp"></span><span class="chip">${Math.max(0, n)} entries</span></summary><div class="dbody"><div class="md" data-dd="${s.id}"></div><p style="margin:8px 0 0"><a href="#lesson-${s.id}">Open the ${fmtDay(s.id)} lesson</a></p></div></details>`;
    }).join("");
    page(`${head("Drive map", "What is in each dated folder", "Your teacher's Google Classroom folders as they appear in Drive, one per session. Open a day to see the files that day, with sizes and whether each was new, changed or carried over.")}
      <div class="callout info" style="margin-bottom:14px"><p><b>Where this comes from.</b> <span class="mono">evsdotnet / dotNetCoureseEVS / latest /</span> holds one folder per session (41 of them). 12-04-2026 sits only in the main list. For the replay of how a project grew, use <a href="#projects">Projects</a>.</p></div>
      <div class="row" style="margin-bottom:10px"><button class="btn ghost sm" data-act="dd-all" data-v="1">Open all</button><button class="btn ghost sm" data-act="dd-all" data-v="0">Close all</button></div>
      ${days}`, "mid");
    $$(".drive-day").forEach((d) => d.addEventListener("toggle", () => {
      const el = $("[data-dd]", d); if (d.open && !el.dataset.ok) { el.dataset.ok = "1"; mdInto(el, tableOf(D.byId[el.dataset.dd]) || "_No file table for this day._"); }
    }));
  };

  /* ---------- Doc pages: assignments, capstone, about ---------- */
  async function docPage(eyebrow, title, lead, src, id) {
    const pages = await E.loadPages();
    page(`${head(eyebrow, title, lead)}<div class="md" id="${id}"></div>`);
    mdInto($("#" + id), src(pages));
  }
  V.assignments = async function () {
    const f = V.assignments.f = V.assignments.f || "appA";
    const pages = await E.loadPages();
    page(`${head("Assignments", "Briefs, worked solutions and reviews", "Seven assignments with worked solutions, pitfalls and self-check rubrics, plus a review of the zips you actually submitted.")}
      <div class="tabs"><button class="${f === "appA" ? "on" : ""}" data-act="as-tab" data-v="appA">A. Assignments and worked solutions</button><button class="${f === "appB" ? "on" : ""}" data-act="as-tab" data-v="appB">B. Your submissions, reviewed</button></div>
      <div class="md" id="as-md"></div>`, "mid");
    mdInto($("#as-md"), pages[f].replace(/^# .*\n/, ""));
  };
  V.recordings = async function () {
    const pages = await E.loadPages();
    const rows = D.meta.recordings;
    page(`${head("Recordings", "22 lecture recordings", "Mapped to the session they belong to. They were not watched or transcribed when this guide was built, so use the written lessons as the map.")}
      <div class="tw"><div class="md"><table><thead><tr><th>#</th><th>Date</th><th>Length</th><th>Size</th><th>Session</th></tr></thead><tbody>${rows.map((r) => {
        const sid = (r.session.match(/^(\d\d-\d\d)/) || [])[1]; const ok = sid && D.byId[sid];
        return `<tr><td>${esc(r.n)}</td><td class="mono">${esc(r.start)}</td><td>${esc(r.length)}</td><td>${esc(r.size)}</td><td>${ok ? `<a href="#lesson-${sid}">${fmtDay(sid)}</a> · ${esc(r.unit)}` : esc(r.session) + " · " + esc(r.unit)}</td></tr>`;
      }).join("")}</tbody></table></div></div>
      <h2 class="sec-h">How to study with recordings</h2><div class="md" id="rec-md"></div>`, "mid");
    const t = pages.appC; const i = t.indexOf("## C.3"); mdInto($("#rec-md"), i > 0 ? t.slice(i) : t);
  };
  V.capstone = async function () {
    await E.loadPart(9);
    const ex = D.parts[9].part.extras;
    page(`${head("Capstone", "The finished app, and what to study next", "Part 9 ends with a working Angular front end calling a JWT-secured .NET API. This page collects its architecture, request flow, run instructions and an honest gap analysis.")}
      ${ex.map((x, i) => `<h2 class="sec-h">${esc(stripTicks(x.title))}</h2><div class="md" id="cap${i}"></div>`).join("")}`, "mid");
    ex.forEach((x, i) => mdInto($("#cap" + i), x.md));
  };
  V.about = async function () {
    const f = V.about.f = V.about.f || "trust";
    const pages = await E.loadPages();
    const srcs = { trust: pages.about.replace(/^# .*\n+(\*.*\*\n+)?/, ""), gaps: pages.appE, claude: pages.appD };
    page(`${head("About this course guide", "What to trust, what is missing, how to study", "")}
      <div class="tabs"><button class="${f === "trust" ? "on" : ""}" data-act="ab-tab" data-v="trust">What to trust</button><button class="${f === "gaps" ? "on" : ""}" data-act="ab-tab" data-v="gaps">Known gaps</button><button class="${f === "claude" ? "on" : ""}" data-act="ab-tab" data-v="claude">Study with Claude</button></div>
      <div class="md" id="ab-md"></div>`, "mid");
    mdInto($("#ab-md"), srcs[f]);
  };
  V.notfound = async function () { page(`${head("Not found", "That page does not exist", `Try the <a href="#home">home page</a> or <a href="#roadmap">roadmap</a>.`)}`); };

  window.EVS_VIEWS = V;
})();
