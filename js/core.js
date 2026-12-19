/* Core helpers: DOM, markdown, data loading, progress store. Plain script, no bundler. */
(function () {
  "use strict";
  const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const MONTH_LONG = ["January","February","March","April","May","June","July","August","September","October","November","December"];

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const slug = (s) => String(s).toLowerCase().replace(/<[^>]+>/g, "").replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-").slice(0, 60) || "x";
  const fmtDay = (sid) => { const [d, m] = sid.split("-"); return `${parseInt(d, 10)} ${MONTHS[parseInt(m, 10) - 1]}`; };
  const fmtLong = (sid) => { const [d, m] = sid.split("-"); return `${parseInt(d, 10)} ${MONTH_LONG[parseInt(m, 10) - 1]} 2026`; };
  const plain = (md) => String(md || "").replace(/`([^`]*)`/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\*([^*]+)\*/g, "$1").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");

  /* ---------- markdown ---------- */
  let sessionIds = new Set();
  function setSessionIds(ids) { sessionIds = new Set(ids); }
  let counter = 0;
  const renderer = {
    html(h) { return esc(typeof h === "string" ? h : h.text || h.raw || ""); },
    code(code, lang) {
      const l = (lang || "").split(/\s/)[0].toLowerCase();
      const map = { cs: "csharp", "c#": "csharp", ts: "typescript", js: "javascript", sh: "bash", shell: "bash", powershell: "bash", ps1: "bash", cmd: "bash", html: "xml", razor: "xml", text: "", txt: "", "": "" };
      const hl = Object.prototype.hasOwnProperty.call(map, l) ? map[l] : l;
      const id = "cb" + (++counter);
      return `<div class="code"><div class="code-h"><span>${esc(l || "code")}</span><button type="button" data-act="copy-code" data-target="${id}">Copy</button></div><pre><code id="${id}" class="${hl ? "language-" + esc(hl) : "nohl"}">${esc(code)}</code></pre></div>`;
    },
    table(header, body) {
      return `<div class="tw"><table><thead>${header}</thead><tbody>${body}</tbody></table></div>`;
    },
    heading(text, level, raw) {
      return `<h${level} id="${slug(raw || text)}">${text}</h${level}>`;
    },
  };
  function ensureMarked() {
    if (ensureMarked.done) return;
    ensureMarked.done = true;
    if (window.marked) window.marked.use({ gfm: true, breaks: false, renderer });
  }
  function md(src) {
    ensureMarked();
    if (!window.marked) return `<pre>${esc(src)}</pre>`;
    return window.marked.parse(String(src || ""));
  }
  /* turn dates like 25-10 into links to lessons, in text nodes only */
  function linkify(root) {
    const re = /(?<![\d:/.-])(\d\d)-(\d\d)(?:-2026)?(?![\d:])/g;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        const p = n.parentElement;
        if (!p || p.closest("a,code,pre,button,textarea,input,.code,h1,h2,h3,h4")) return NodeFilter.FILTER_REJECT;
        return re.test(n.nodeValue) ? (re.lastIndex = 0, NodeFilter.FILTER_ACCEPT) : NodeFilter.FILTER_REJECT;
      },
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((n) => {
      const frag = document.createDocumentFragment();
      let last = 0; const t = n.nodeValue; re.lastIndex = 0; let m, changed = false;
      while ((m = re.exec(t))) {
        const sid = `${m[1]}-${m[2]}`;
        if (!sessionIds.has(sid)) continue;
        frag.append(t.slice(last, m.index));
        const a = document.createElement("a");
        a.href = "#lesson-" + sid; a.textContent = m[0]; a.className = "dlink";
        frag.append(a); last = m.index + m[0].length; changed = true;
      }
      if (changed) { frag.append(t.slice(last)); n.replaceWith(frag); }
    });
  }
  function enhance(root) {
    root = root || document;
    if (window.hljs) $$("pre code[class*=language-]", root).forEach((el) => { if (!el.dataset.hl) { el.dataset.hl = "1"; try { window.hljs.highlightElement(el); } catch (e) { /* unknown language */ } } });
    $$(".md", root).forEach((el) => { if (!el.dataset.lk) { el.dataset.lk = "1"; linkify(el); } });
  }
  function mdInto(el, src) { el.innerHTML = md(src); enhance(el); }

  /* ---------- data ---------- */
  const cache = {};
  async function getJSON(url) {
    if (!cache[url]) cache[url] = fetch(url).then((r) => { if (!r.ok) throw new Error(url + " " + r.status); return r.json(); });
    return cache[url];
  }
  const D = { meta: null, pages: null, parts: {}, byId: {}, ord: {} };
  async function loadMeta() {
    D.meta = await getJSON("data/meta.json");
    D.meta.sessions.forEach((s, i) => { D.byId[s.id] = s; D.ord[s.id] = i; });
    setSessionIds(D.meta.sessions.map((s) => s.id));
    return D.meta;
  }
  async function loadPart(pid) {
    const key = String(pid).padStart(2, "0");
    if (!D.parts[pid]) D.parts[pid] = await getJSON(`data/part-${key}.json`);
    D.parts[pid].sessions.forEach((s) => (D.byId[s.id] = Object.assign(D.byId[s.id] || {}, s)));
    return D.parts[pid];
  }
  async function loadAllParts() { await Promise.all([1, 2, 3, 4, 5, 6, 7, 8, 9].map(loadPart)); }
  async function loadPages() { if (!D.pages) D.pages = await getJSON("data/pages.json"); return D.pages; }
  const partColor = (pid) => `var(--p${pid})`;

  /* ---------- progress store ---------- */
  const KEY = "evs-course-progress-v1";
  const S = { done: {}, ex: {}, tool: {}, known: {}, notes: {}, steps: {}, theme: "" };
  const listeners = new Set();
  let remoteReady = false, remoteDoc = null, saveTimer = null, dirtyBeforeRemote = false;
  function loadLocal() {
    try { const raw = localStorage.getItem(KEY); if (raw) Object.assign(S, JSON.parse(raw)); } catch (e) { /* storage blocked */ }
  }
  function mergeInto(base, other) {
    ["done", "ex", "tool", "known", "steps"].forEach((k) => { base[k] = Object.assign({}, other[k] || {}, base[k] || {}); });
    base.notes = Object.assign({}, other.notes || {}, base.notes || {});
    if (!base.theme && other.theme) base.theme = other.theme;
  }
  function snapshotState() { return JSON.parse(JSON.stringify(S)); }
  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ }
    if (!remoteDoc) return;
    if (!remoteReady) { dirtyBeforeRemote = true; return; }
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { try { Promise.resolve(remoteDoc.set(Object.assign(snapshotState(), { updated: Date.now() }))).catch(() => {}); } catch (e) { /* ignore */ } }, 900);
  }
  function emit() { listeners.forEach((f) => { try { f(); } catch (e) { console.error(e); } }); }
  function set(group, key, val) {
    if (val) S[group][key] = val === true ? 1 : val; else delete S[group][key];
    persist(); emit();
  }
  function setNote(sid, text) { if (text) S.notes[sid] = text; else delete S.notes[sid]; persist(); }
  async function connectRemote() {
    if (!window.claude || !window.claude.use) return;
    try {
      const [db, user] = await Promise.all([window.claude.use("db"), window.claude.use("user")]);
      if (!db || !user) return;
      const uid = await user.id();
      if (!uid) return;
      remoteDoc = db.doc("data/users/" + uid + "/progress");
      const snap = await Promise.race([remoteDoc.get(), new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 10000))]);
      if (snap.exists && !(snap.metadata && snap.metadata.fromCache)) { mergeInto(S, snap.data()); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } emit(); }
      remoteReady = !(snap.metadata && snap.metadata.fromCache && !snap.exists);
      if (!remoteReady) remoteReady = true; // cache-only answer, still allow later user edits to save
      if (dirtyBeforeRemote) persist();
    } catch (e) { remoteDoc = null; }
  }

  /* ---------- small UI helpers ---------- */
  let toastT;
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 1600); }
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); toast("Copied"); return true; }
    catch (e) {
      const ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.append(ta); ta.select();
      let ok = false; try { ok = document.execCommand("copy"); } catch (e2) { /* ignore */ }
      ta.remove(); toast(ok ? "Copied" : "Select the text and copy it by hand"); return ok;
    }
  }
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const bar = (a, b) => `<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${b}" aria-valuenow="${a}"><i style="width:${pct(a, b)}%"></i></div>`;
  function ring(p, size) {
    const r = 44, c = 2 * Math.PI * r;
    return `<div class="ring" style="width:${size || 104}px;height:${size || 104}px"><svg viewBox="0 0 104 104" width="100%" height="100%"><circle cx="52" cy="52" r="${r}" fill="none" stroke="var(--raised)" stroke-width="9"/><circle cx="52" cy="52" r="${r}" fill="none" stroke="var(--ok)" stroke-width="9" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p / 100)}"/></svg><b>${p}%</b></div>`;
  }

  window.EVS = { $, $$, esc, slug, fmtDay, fmtLong, plain, md, mdInto, enhance, linkify, D, loadMeta, loadPart, loadAllParts, loadPages, getJSON, partColor, S, set, setNote, loadLocal, connectRemote, listeners, emit, persist, toast, copyText, pct, bar, ring, MONTH_LONG, MONTHS };
})();
