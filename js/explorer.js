/* Projects index, project detail and the file explorer that replays a project's growth. */
(function () {
  "use strict";
  const E = window.EVS;
  const { $, $$, esc, fmtDay, md, mdInto, enhance, D, S, partColor, bar, pct } = E;
  const V = window.EVS_VIEWS;
  const PCOL = { "console-csharp": 1, "sql-scripts": 3, "ef-core-intro": 4, relations: 4, "tasker-api": 5, "html-css-labs": 7, "typescript-lab": 6, "angular-app": 8, "course-material": 9 };
  const colorOf = (p) => partColor(PCOL[p.id] || 1);
  const X = { tab: {}, date: {}, sel: {}, open: {}, playT: null };
  const strip = (t) => String(t).replace(/`/g, "");

  function page(html, cls) { const m = $("#main"); m.innerHTML = `<div class="page ${cls || ""}">${html}</div>`; m.scrollTop = 0; enhance(m); }
  function projectById(id) { return D.meta.projects.find((p) => p.id === id); }

  /* state of a node at a date (session id) */
  function nodeState(n, d) {
    const o = D.ord[d];
    let exists = false, status = "carried", lastEv = null;
    for (const [ed, k] of n.events) {
      const eo = D.ord[ed];
      if (eo > o) break;
      lastEv = k;
      if (k === "N") exists = true;
      if (k === "D") exists = false;
      if (eo === o) status = k === "N" ? "new" : k === "C" ? "changed" : "gone";
    }
    if (n.events.length === 0) exists = true;
    return { exists, status };
  }
  function gone(n, d) {
    const o = D.ord[d];
    return n.events.some(([ed, k]) => k === "D" && D.ord[ed] === o);
  }

  function buildTree(p, d) {
    const root = { name: "", path: "", kids: {}, dirs: {}, isDir: true };
    const dirInfo = {};
    p.tree.forEach((n) => { if (n.dir) dirInfo[n.path] = n; });
    const visible = [];
    p.tree.forEach((n) => {
      const st = nodeState(n, d);
      if (n.dir && n.events.length === 0) return; // descriptive folder only
      if (st.exists || gone(n, d)) visible.push({ n, st: gone(n, d) ? { exists: false, status: "gone" } : st });
    });
    visible.forEach(({ n, st }) => {
      const segs = n.path.split("/");
      let cur = root, acc = "";
      segs.forEach((seg, i) => {
        acc = acc ? acc + "/" + seg : seg;
        const last = i === segs.length - 1;
        if (!cur.kids[seg]) cur.kids[seg] = { name: seg, path: acc, kids: {}, isDir: !last || n.dir, info: dirInfo[acc] || null, node: null, st: null };
        cur = cur.kids[seg];
        if (last) { cur.node = n; cur.st = st; cur.isDir = n.dir; }
      });
    });
    // roll up folder status
    (function roll(t) {
      const ks = Object.values(t.kids);
      ks.forEach(roll);
      if (t.isDir && t !== root) {
        const sts = ks.map((k) => k.rolled || (k.st && k.st.status) || "carried");
        const live = sts.filter((x) => x !== "gone");
        t.rolled = live.length && live.every((x) => x === "new") ? "new" : sts.includes("new") || sts.includes("changed") ? "changed" : sts.every((x) => x === "gone") && ks.length ? "gone" : "carried";
        if (t.st && t.st.status === "new") t.rolled = "new";
        t.count = ks.reduce((a, k) => a + (k.isDir ? k.count || 0 : 1), 0);
      }
    })(root);
    return root;
  }
  function stats(p, d) {
    let total = 0, nw = 0, ch = 0, gn = 0;
    p.tree.forEach((n) => {
      if (n.dir && n.events.length === 0) return;
      const st = nodeState(n, d);
      if (gone(n, d)) { gn++; return; }
      if (!st.exists) return;
      total++; if (st.status === "new") nw++; if (st.status === "changed") ch++;
    });
    return { total, nw, ch, gn };
  }
  function renderTree(t, p, d, depth) {
    const keys = Object.keys(t.kids).sort((a, b) => { const A = t.kids[a], B = t.kids[b]; if (A.isDir !== B.isDir) return A.isDir ? -1 : 1; return a.localeCompare(b, "en", { numeric: true }); });
    return keys.map((k) => {
      const c = t.kids[k];
      const open = X.open[p.id + ":" + c.path];
      const sel = X.sel[p.id] === c.path;
      const stat = c.isDir ? c.rolled : c.st.status;
      const cls = stat === "new" ? "s-new" : stat === "changed" ? "s-changed" : "";
      const badge = stat === "new" ? '<span class="badge b-new">NEW</span>' : stat === "changed" ? '<span class="badge b-changed">CHANGED</span>' : stat === "gone" ? '<span class="badge b-gone">GONE</span>' : "";
      if (c.isDir) {
        const isOpen = open === undefined ? (depth < 1 || c.rolled === "new" || c.rolled === "changed") : open;
        return `<div><div class="tr-row ${cls} ${sel ? "sel" : ""}" data-act="tr-dir" data-p="${p.id}" data-path="${esc(c.path)}" data-open="${isOpen ? 1 : 0}"><span class="ico">${isOpen ? "▾" : "▸"}</span><span class="nm">${esc(k)}/</span>${c.count ? `<span class="muted" style="font-size:11px">${c.count}</span>` : ""}${badge}</div>${isOpen ? `<div class="tr-kids">${renderTree(c, p, d, depth + 1)}</div>` : ""}</div>`;
      }
      return `<div class="tr-row ${cls} ${sel ? "sel" : ""}" data-act="tr-file" data-p="${p.id}" data-path="${esc(c.path)}"><span class="ico">·</span><span class="nm">${esc(k)}</span>${badge}</div>`;
    }).join("");
  }
  function detail(p, d) {
    const path = X.sel[p.id];
    if (!path) return `<div class="card flat"><b>Click a file or folder</b><p class="muted" style="margin:6px 0 0;font-size:13.5px">You get its purpose, and every session in which it appeared, changed or disappeared.</p></div>`;
    const n = p.tree.find((q) => q.path === path && (!q.dir || q.events.length));
    const dirInfo = p.tree.find((q) => q.path === path && q.dir);
    const info = n || dirInfo;
    if (!info) { return `<div class="card flat"><div class="mono" style="font-size:12.5px;word-break:break-all">${esc(path)}/</div><p class="muted" style="font-size:13.5px">A folder. It holds ${p.tree.filter((q) => q.path.startsWith(path + "/") && (!q.dir || q.events.length)).length} tracked items across the project's life.</p></div>`; }
    const evs = (n ? n.events : []);
    const st = n ? nodeState(n, d) : null;
    const where = n && n.inferred ? '<div class="callout" style="margin-top:10px"><p>The exact folder is inferred. That day\'s file table listed the bare file name.</p></div>' : "";
    return `<div class="card flat"><div class="eyebrow">${n && !n.dir ? "File" : "Folder"}</div><div class="mono" style="font-size:13px;word-break:break-all;margin:4px 0 8px">${esc(info.path)}${info.dir ? "/" : ""}</div>
      <p style="margin:0 0 10px">${esc(info.purpose || "")}</p>
      ${evs.length ? `<div class="eyebrow" style="margin-bottom:6px">History</div><div class="hist">${evs.map(([ed, k]) => `<a class="${k}" href="#lesson-${ed}" title="${k === "N" ? "Created" : k === "C" ? "Changed" : "No longer listed"}">${fmtDay(ed)} ${k === "N" ? "new" : k === "C" ? "changed" : "gone"}</a>`).join("")}</div>` : ""}
      ${st ? `<p class="muted" style="font-size:13px;margin:10px 0 0">On ${fmtDay(d)}: <b>${st.exists ? st.status : "not present"}</b></p>` : ""}
      <div class="row" style="margin-top:12px"><button class="btn ghost sm" data-act="copy" data-text="${esc(info.path)}">Copy path</button><a class="btn ghost sm" href="#lesson-${d}">Open ${fmtDay(d)} lesson</a></div>${where}</div>`;
  }
  function explorer(p) {
    const d = p.dates[X.date[p.id] == null ? p.dates.length - 1 : X.date[p.id]];
    const i = p.dates.indexOf(d);
    const root = buildTree(p, d), st = stats(p, d);
    const counts = p.dates.map((dd) => stats(p, dd).total), mx = Math.max(...counts, 1);
    return `<div class="xp"><div class="xp-tree"><div class="xp-bar">
        <div class="row" style="margin-bottom:8px"><button class="btn ghost sm" data-act="x-step" data-p="${p.id}" data-v="-1" ${i === 0 ? "disabled" : ""}>Back</button><button class="btn ghost sm" data-act="x-play" data-p="${p.id}">${X.playT ? "Pause" : "Play"}</button><button class="btn ghost sm" data-act="x-step" data-p="${p.id}" data-v="1" ${i === p.dates.length - 1 ? "disabled" : ""}>Next</button>
          <b style="margin-left:6px">${E.fmtLong(d)}</b><span class="sp"></span><span class="chip">${st.total} items</span>${st.nw ? `<span class="chip b-new">${st.nw} new</span>` : ""}${st.ch ? `<span class="chip b-changed">${st.ch} changed</span>` : ""}${st.gn ? `<span class="chip b-gone">${st.gn} gone</span>` : ""}</div>
        ${p.dates.length > 1 ? `<input type="range" min="0" max="${p.dates.length - 1}" value="${i}" data-act="x-range" data-p="${p.id}" aria-label="Session date">
        <div class="xp-ticks">${p.dates.map((dd, j) => `<button type="button" class="${j === i ? "on" : ""}" data-act="x-set" data-p="${p.id}" data-v="${j}">${dd}</button>`).join("")}</div>` : ""}
      </div>
      <div class="xp-body">${renderTree(root, p, d, 0) || '<p class="muted" style="padding:10px">Nothing is listed for this project on this date.</p>'}</div>
      <div class="row" style="padding:8px 12px;border-top:1px solid var(--line)"><button class="btn ghost sm" data-act="x-all" data-p="${p.id}" data-v="1">Expand all</button><button class="btn ghost sm" data-act="x-all" data-p="${p.id}" data-v="0">Collapse all</button><span class="sp"></span><span class="muted" style="font-size:12px">A file with no later entry is assumed to carry on.</span></div></div>
      <div class="xp-side"><div class="card flat"><div class="eyebrow" style="margin-bottom:8px">Project size by session</div><div class="spark">${counts.map((c, j) => `<button type="button" class="${j === i ? "on" : ""}" style="height:${Math.max(8, (c / mx) * 100)}%" data-act="x-set" data-p="${p.id}" data-v="${j}" title="${p.dates[j]}: ${c} items" aria-label="${p.dates[j]}: ${c} items"></button>`).join("")}</div></div>
      <div id="x-detail">${detail(p, d)}</div></div></div>`;
  }

  /* ---------- views ---------- */
  V.projects = async function () {
    const ps = D.meta.projects;
    page(`<div class="eyebrow">Projects</div><h1 class="h1">The nine things you build</h1><p class="lead">Each project has its own file explorer. Slide through the sessions to watch files appear, change and disappear, the way they did on the teacher's machine.</p>
      <div class="grid c3">${ps.map((p) => {
        const sd = p.dates.filter((d) => S.done[d]).length;
        return `<a class="card pcard" style="--c:${colorOf(p)}" href="#project-${p.id}"><div class="kind">${esc(p.kind)}</div><h3>${esc(p.name)}</h3><p class="muted" style="font-size:13.5px;margin:0 0 10px">${esc(p.short)}</p>
          <div class="row" style="gap:6px;margin-bottom:10px">${p.stack.slice(0, 4).map((s) => `<span class="chip">${esc(s)}</span>`).join("")}</div>
          <div class="mono muted" style="font-size:11.5px">${fmtDay(p.dates[0])} to ${fmtDay(p.dates[p.dates.length - 1])} · ${p.dates.length} sessions · ${p.tree.filter((n) => !n.dir || n.events.length).length} items</div><div style="margin-top:8px">${bar(sd, p.dates.length)}</div></a>`;
      }).join("")}</div>`, "mid");
  };

  const TABS = [["files", "File explorer"], ["story", "Story"], ["build", "Build it yourself"], ["pitfalls", "Pitfalls"]];
  V.project = async function (id) {
    const p = projectById(id); if (!p) return V.notfound();
    if (E.X.pickPath && E.X.pickPath[0] === id) {
      const path = E.X.pickPath[1]; E.X.pickPath = null;
      const n = p.tree.find((q) => q.path === path);
      X.tab[id] = "files"; X.sel[id] = path;
      if (n && n.events.length) X.date[id] = Math.max(0, p.dates.indexOf(n.events[0][0]));
      const segs = path.split("/"); let acc = ""; segs.forEach((sg, i) => { acc = acc ? acc + "/" + sg : sg; if (i < segs.length - 1) X.open[id + ":" + acc] = true; });
    }
    const tab = X.tab[id] || "files";
    let body = "";
    if (tab === "files") body = explorer(p);
    if (tab === "story") body = `<div class="callout info" style="margin-bottom:16px"><p>${esc(p.summary)}</p></div><h2 class="sec-h">How it is organised</h2><ul class="md" style="padding-left:20px">${p.architecture.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>
      <h2 class="sec-h">Session by session</h2>${p.milestones.map((m) => `<a class="tl" style="--c:${colorOf(p)}" href="#lesson-${m.d}"><div class="day">${parseInt(m.d, 10)}<small>${E.MONTHS[parseInt(m.d.split("-")[1], 10) - 1]}</small></div><div><p style="color:var(--ink)">${esc(m.t)}</p></div><div class="side-info"><span>Open lesson</span></div></a>`).join("")}`;
    if (tab === "build") {
      const done = p.rebuild.filter((_, i) => S.steps[id + ":" + i]).length;
      body = `<p class="muted">Rebuild this project yourself. Tick each step. ${done} of ${p.rebuild.length} done.</p><ol class="steps">${p.rebuild.map((s, i) => `<li class="${S.steps[id + ":" + i] ? "done" : ""}"><input type="checkbox" class="chk" data-act="step" data-k="${id}:${i}" ${S.steps[id + ":" + i] ? "checked" : ""} aria-label="Step ${i + 1} done"><div>${md(s).replace(/<\/?p>/g, "")}</div></li>`).join("")}</ol>
        ${p.run.length ? `<h2 class="sec-h">Run it</h2>${p.run.map((c) => `<div class="cmd"><code>${esc(c)}</code><button type="button" data-act="copy" data-text="${esc(c)}">Copy</button></div>`).join("")}` : ""}
        <h2 class="sec-h">Stack</h2><div class="row">${p.stack.map((s) => `<span class="chip">${esc(s)}</span>`).join("")}</div>`;
    }
    if (tab === "pitfalls") body = `<p class="muted">Things the guide found while reading this project's files. Learn from them, do not copy them.</p><div class="grid">${p.pitfalls.map((x) => `<div class="callout bad"><p>${esc(x)}</p></div>`).join("")}</div>`;
    page(`<div style="border-top:5px solid ${colorOf(p)};padding-top:14px"><div class="eyebrow">${esc(p.kind)} · <a href="#projects">All projects</a></div><h1 class="h1">${esc(p.name)}</h1><p class="lead" style="margin-bottom:0">${esc(p.short)}</p></div>
      <div class="tabs">${TABS.map(([k, l]) => `<button class="${tab === k ? "on" : ""}" data-act="p-tab" data-p="${id}" data-v="${k}">${l}</button>`).join("")}</div>${body}`, "wide");
  };

  /* partial refresh of the explorer so scroll position survives */
  function redraw(pid) {
    const p = projectById(pid); const host = $(".xp"); if (!host) return;
    const keep = $(".xp-body") ? $(".xp-body").scrollTop : 0;
    host.outerHTML = explorer(p);
    const b = $(".xp-body"); if (b) b.scrollTop = keep;
  }
  function setDate(pid, j) { X.date[pid] = j; redraw(pid); }
  E.X = {
    setTab(pid, v) { X.tab[pid] = v; V.project(pid); },
    step(pid, dv) { const p = projectById(pid); const i = (X.date[pid] == null ? p.dates.length - 1 : X.date[pid]) + dv; if (i >= 0 && i < p.dates.length) setDate(pid, i); },
    set: setDate,
    play(pid) {
      const p = projectById(pid);
      if (X.playT) { clearInterval(X.playT); X.playT = null; redraw(pid); return; }
      if ((X.date[pid] == null ? p.dates.length - 1 : X.date[pid]) >= p.dates.length - 1) X.date[pid] = 0;
      redraw(pid);
      X.playT = setInterval(() => {
        const i = (X.date[pid] == null ? 0 : X.date[pid]) + 1;
        if (i >= p.dates.length || !$(".xp")) { clearInterval(X.playT); X.playT = null; redraw(pid); return; }
        setDate(pid, i);
      }, 1400);
    },
    dir(pid, path, open) { X.open[pid + ":" + path] = !open; X.sel[pid] = path; redraw(pid); },
    file(pid, path) { X.sel[pid] = path; const p = projectById(pid); const d = p.dates[X.date[pid] == null ? p.dates.length - 1 : X.date[pid]]; $$(".tr-row.sel").forEach((e) => e.classList.remove("sel")); $$(".tr-row").forEach((e) => { if (e.dataset.path === path) e.classList.add("sel"); }); $("#x-detail").innerHTML = detail(p, d); },
    all(pid, v) {
      const p = projectById(pid); const d = p.dates[X.date[pid] == null ? p.dates.length - 1 : X.date[pid]];
      p.tree.forEach((n) => { const segs = n.path.split("/"); let acc = ""; segs.forEach((s, i) => { acc = acc ? acc + "/" + s : s; if (i < segs.length - 1 || n.dir) X.open[pid + ":" + acc] = v; }); });
      redraw(pid);
    },
    stop() { if (X.playT) { clearInterval(X.playT); X.playT = null; } },
    ensure(pid, sid) { const p = projectById(pid); const j = p.dates.indexOf(sid); if (j >= 0) X.date[pid] = j; },
    forSession(sid) { return D.meta.projects.find((p) => p.id !== "course-material" && p.dates.includes(sid)); },
  };
})();
