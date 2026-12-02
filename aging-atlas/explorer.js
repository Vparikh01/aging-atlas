// The Aging Atlas data explorer. Plain JS + SVG, no libraries.
// Reads data/explorer.json (built by scripts/build_data.py).
(() => {
  const root = document.getElementById("explorer");
  if (!root) return;
  const SVGNS = "http://www.w3.org/2000/svg";
  const C = { surf: "#FAF7F2", grid: "#DDD3CB", axis: "#C6B9AE", ink: "#1C2541", muted: "#575E73", dot: "#8E3550", soft: "#D4A0B2" };
  // ordinal ramp, one hue, light -> dark (validated: monotone L, light end 2.07:1 on surface)
  const RAMP = ["#D4A0B2", "#B76C88", "#8E3550", "#561C33"];
  const RAMP_TEXT = [C.ink, C.ink, "#FFFFFF", "#FFFFFF"];
  const WORDS = ["Never", "Rarely", "Sometimes", "Often"];
  const SPLITS = {
    gender: { label: "Gender", order: ["Woman", "Man"] },
    ageBand: { label: "Age" },
    living: { label: "Household", order: ["Alone", "With spouse", "With family"] },
    bornUS: { label: "Where born", order: [true, false], name: (v) => (v ? "Born in the US" : "Born abroad") },
    mode: { label: "Interview format", order: ["in person", "video call", "phone"], name: (v) => v[0].toUpperCase() + v.slice(1) },
    group: { label: "Background" },
  };

  const form = document.getElementById("ex-filters");
  const tip = document.getElementById("tip");
  let DATA = null;

  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(SVGNS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (parent) parent.appendChild(n);
    return n;
  };
  const txt = (parent, x, y, s, attrs = {}) => {
    const t = el("text", { x, y, fill: C.muted, "font-size": 13, "font-family": "Epilogue, system-ui, sans-serif", ...attrs }, parent);
    t.textContent = s;
    return t;
  };
  const fmt = (v) => (v == null ? "–" : String(Math.round(v)));
  const storyHref = (id) => `${root.dataset.stories}${id.toLowerCase()}/${root.dataset.index || ""}`;

  function state() {
    const f = new FormData(form);
    return {
      gender: f.get("gender"), ageBand: f.get("ageBand"), living: f.get("living"),
      bornUS: f.get("bornUS"), mode: f.get("mode"), version: f.get("version") || "8",
      split: document.getElementById("split").value,
    };
  }
  function selection(s) {
    return DATA.rows.filter((r) =>
      (!s.gender || r.gender === s.gender) && (!s.ageBand || r.ageBand === s.ageBand) &&
      (!s.living || r.living === s.living) && (!s.bornUS || String(r.bornUS) === s.bornUS) &&
      (!s.mode || r.mode === s.mode));
  }
  const scoreOf = (r, v) => (v === "6" ? r.score6 : r.score8);

  // ---------- tooltip ----------
  function showTip(evt, lines, anchor) {
    tip.replaceChildren();
    lines.forEach(([s, strong]) => { const n = document.createElement(strong ? "strong" : "span"); n.textContent = s; tip.appendChild(n); tip.appendChild(document.createElement("br")); });
    tip.hidden = false;
    let x, y;
    if (evt && evt.clientX != null && evt.type.startsWith("pointer")) { x = evt.clientX + 14; y = evt.clientY + 14; }
    else { const b = anchor.getBoundingClientRect(); x = b.right + 8; y = b.top; }
    const w = tip.offsetWidth, h = tip.offsetHeight;
    if (x + w > innerWidth - 8) x = Math.max(8, x - w - 28);
    if (y + h > innerHeight - 8) y = Math.max(8, innerHeight - h - 8);
    tip.style.left = `${x}px`; tip.style.top = `${y}px`;
  }
  const hideTip = () => { tip.hidden = true; };
  function bindTip(node, lines, href) {
    node.setAttribute("tabindex", "0");
    node.classList.add("hit");
    node.addEventListener("pointermove", (e) => showTip(e, lines, node));
    node.addEventListener("pointerleave", hideTip);
    node.addEventListener("focus", (e) => showTip(e, lines, node));
    node.addEventListener("blur", hideTip);
    if (href) {
      node.setAttribute("role", "link");
      node.addEventListener("click", () => (location.href = href));
      node.addEventListener("keydown", (e) => { if (e.key === "Enter") location.href = href; });
    }
  }

  // ---------- stats ----------
  function renderStats(vals, total) {
    const put = (k, v) => (document.querySelector(`#ex-stats [data-k="${k}"]`).textContent = v);
    const sorted = [...vals].sort((a, b) => a - b);
    const mean = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
    const med = vals.length ? (sorted.length % 2 ? sorted[(sorted.length - 1) / 2] : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2) : null;
    put("n", `${vals.length} of ${total}`);
    put("mean", fmt(mean));
    put("median", fmt(med));
    put("range", vals.length ? `${fmt(sorted[0])}–${fmt(sorted[sorted.length - 1])}` : "–");
  }

  // ---------- chart 1: dot plot ----------
  function renderDots(rows, v) {
    const host = document.getElementById("chart-dots");
    host.replaceChildren();
    const pts = rows.filter((r) => scoreOf(r, v) != null);
    const W = Math.max(300, host.clientWidth), r = W < 480 ? 5 : 7, step = r * 2 + 3;
    const bins = new Map();
    pts.sort((a, b) => scoreOf(a, v) - scoreOf(b, v)).forEach((p) => {
      const b = Math.min(19, Math.floor(scoreOf(p, v) / 5));
      if (!bins.has(b)) bins.set(b, []);
      bins.get(b).push(p);
    });
    const tall = Math.max(4, ...[...bins.values()].map((b) => b.length));
    const L = 12, R = 12, top = 10, H = top + tall * step + 40;
    const x = (s) => L + (s / 100) * (W - L - R);
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `Dot plot of ${pts.length} loneliness scores from 0 to 100.` }, host);
    const base = top + tall * step + 4;
    [0, 25, 50, 75, 100].forEach((t) => {
      el("line", { x1: x(t), x2: x(t), y1: top, y2: base, stroke: C.grid, "stroke-width": 1 }, svg);
      txt(svg, x(t), base + 20, String(t), { "text-anchor": t === 0 ? "start" : t === 100 ? "end" : "middle" });
    });
    el("line", { x1: L, x2: W - R, y1: base, y2: base, stroke: C.axis, "stroke-width": 1 }, svg);
    txt(svg, L, base + 36, "Less lonely", { "font-size": 12 });
    txt(svg, W - R, base + 36, "More lonely", { "font-size": 12, "text-anchor": "end" });
    for (const [b, list] of bins) {
      list.forEach((p, k) => {
        const g = el("g", {}, svg);
        const cx = x(b * 5 + 2.5), cy = base - r - 3 - k * step;
        el("circle", { cx, cy, r: Math.max(12, r + 4), fill: "transparent" }, g);
        el("circle", { class: "mk", cx, cy, r, fill: C.dot, stroke: C.surf, "stroke-width": 2 }, g);
        bindTip(g, [[`${Math.round(scoreOf(p, v))} / 100`, true], [`${p.id} · ${p.gender}, ${p.ageBand}`], ["Click to read the interview"]], storyHref(p.id));
      });
    }
    if (!pts.length) txt(svg, W / 2, top + 30, "Nobody in this selection has a score.", { "text-anchor": "middle" });
  }

  // ---------- chart 2: groups ----------
  function renderGroups(rows, v, split) {
    const host = document.getElementById("chart-groups");
    host.replaceChildren();
    const spec = SPLITS[split];
    const name = spec.name || ((g) => String(g));
    const keys = spec.order || [...new Set(DATA.rows.map((r) => r[split]))].sort();
    const groups = keys.map((k) => ({ k, pts: rows.filter((r) => r[split] === k && scoreOf(r, v) != null) })).filter((g) => g.pts.length || !rows.length);
    const W = Math.max(300, host.clientWidth), narrow = W < 560;
    const labelW = narrow ? 0 : 170, rowH = narrow ? 64 : 46, top = 6;
    const L = labelW + 10, R = 80;
    const H = top + groups.length * rowH + 30;
    const x = (s) => L + (s / 100) * (W - L - R);
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `Scores by ${spec.label.toLowerCase()}.` }, host);
    const bottom = top + groups.length * rowH;
    [0, 25, 50, 75, 100].forEach((t) => {
      el("line", { x1: x(t), x2: x(t), y1: top, y2: bottom, stroke: C.grid, "stroke-width": 1 }, svg);
      txt(svg, x(t), bottom + 18, String(t), { "text-anchor": "middle" });
    });
    groups.forEach((g, i) => {
      const y0 = top + i * rowH, cy = y0 + (narrow ? rowH - 22 : rowH / 2);
      txt(svg, narrow ? L : labelW, narrow ? y0 + 18 : cy + 5, name(g.k), { fill: C.ink, "font-size": 14, "text-anchor": narrow ? "start" : "end" });
      el("line", { x1: x(0), x2: x(100), y1: cy, y2: cy, stroke: C.axis, "stroke-width": 1 }, svg);
      g.pts.forEach((p, k) => {
        const s = scoreOf(p, v), jitter = ((k * 37) % 5 - 2) * 3;
        const gg = el("g", {}, svg);
        el("circle", { cx: x(s), cy: cy + jitter, r: 12, fill: "transparent" }, gg);
        el("circle", { class: "mk", cx: x(s), cy: cy + jitter, r: 5, fill: C.soft, stroke: C.surf, "stroke-width": 2 }, gg);
        bindTip(gg, [[`${Math.round(s)} / 100`, true], [`${p.id} · ${name(g.k)}`]], storyHref(p.id));
      });
      if (g.pts.length) {
        const m = g.pts.reduce((a, p) => a + scoreOf(p, v), 0) / g.pts.length;
        const bar = el("g", {}, svg);
        el("rect", { x: x(m) - 10, y: cy - 16, width: 20, height: 32, fill: "transparent" }, bar);
        el("rect", { class: "mk", x: x(m) - 2, y: cy - 13, width: 4, height: 26, rx: 2, fill: C.ink }, bar);
        bindTip(bar, [[`Average ${Math.round(m)}`, true], [`${name(g.k)}, ${g.pts.length} ${g.pts.length === 1 ? "person" : "people"}`]]);
        txt(svg, W - R + 10, cy + 5, `avg ${Math.round(m)} · ${g.pts.length}`, { fill: C.ink, "font-size": 13 });
      }
    });
    if (!groups.length) txt(svg, W / 2, 30, "Nobody in this selection has a score.", { "text-anchor": "middle" });
  }

  // ---------- chart 3: items ----------
  function renderItems(rows, v) {
    const host = document.getElementById("chart-items");
    host.replaceChildren();
    const lg = document.getElementById("legend3");
    if (!lg.childElementCount) WORDS.forEach((w, i) => { const s = document.createElement("span"); const sw = document.createElement("i"); sw.style.background = RAMP[i]; s.append(sw, w); lg.appendChild(s); });
    DATA.items.forEach((item, idx) => {
      const n = idx + 1;
      if (v === "6" && (n === 3 || n === 6)) return;
      const counts = [0, 0, 0, 0]; let valid = 0;
      rows.forEach((r) => {
        const c = r.items[idx];
        if (c == null) return;
        valid++;
        if (Number.isInteger(c)) counts[c - 1] += 1;
        else { counts[Math.floor(c) - 1] += 0.5; counts[Math.ceil(c) - 1] += 0.5; }
      });
      const row = document.createElement("div"); row.className = "irow";
      const lab = document.createElement("div"); lab.className = "ilab";
      const strong = document.createElement("strong"); strong.textContent = `${n}. `;
      lab.append(strong, item + (n === 3 || n === 6 ? " (reversed)" : ""));
      const meta = document.createElement("span"); meta.className = "imeta"; meta.textContent = `${valid} answers`;
      lab.appendChild(meta);
      const bar = document.createElement("div"); bar.className = "ibar";
      counts.forEach((c, k) => {
        if (!c) return;
        const share = c / valid;
        const seg = document.createElement("div"); seg.className = "iseg";
        seg.style.flex = `${share} 0 0`; seg.style.background = RAMP[k]; seg.style.color = RAMP_TEXT[k];
        const pct = Math.round(share * 100);
        if (share >= 0.12) seg.textContent = `${pct}%`;
        const cnt = Number.isInteger(c) ? c : c.toFixed(1);
        bindTip(seg, [[`${pct}% ${WORDS[k].toLowerCase()}`, true], [`${cnt} of ${valid} answers`], [`Item ${n}`]]);
        bar.appendChild(seg);
      });
      if (!valid) { bar.textContent = "No answers in this selection"; bar.classList.add("empty"); }
      row.append(lab, bar);
      host.appendChild(row);
    });
  }

  // ---------- table ----------
  let sortKey = "id", sortDir = 1;
  function renderTable(rows, v) {
    const cols = [
      ["id", "ID"], ["gender", "Gender"], ["ageBand", "Age"], ["living", "Household"], ["born", "Born"], ["mode", "Format"],
      ["nValid", "Valid items", true], ["score8", "ULS-8 (0–100)", true], ["score6", "ULS-6 (0–100)", true],
    ];
    const t = document.getElementById("ex-table");
    const thead = t.tHead, tbody = t.tBodies[0];
    thead.replaceChildren(); tbody.replaceChildren();
    const tr = document.createElement("tr");
    cols.forEach(([k, name, num]) => {
      const th = document.createElement("th"); if (num) th.className = "num";
      const b = document.createElement("button"); b.type = "button";
      b.textContent = name + (sortKey === k ? (sortDir > 0 ? " ↑" : " ↓") : "");
      th.setAttribute("aria-sort", sortKey === k ? (sortDir > 0 ? "ascending" : "descending") : "none");
      b.addEventListener("click", () => { sortDir = sortKey === k ? -sortDir : 1; sortKey = k; renderTable(rows, v); });
      th.appendChild(b); tr.appendChild(th);
    });
    thead.appendChild(tr);
    const val = (r, k) => (k === "born" ? (r.bornUS ? "US" : "Abroad") : r[k]);
    [...rows].sort((a, b) => {
      const x = val(a, sortKey), y = val(b, sortKey);
      if (x == null) return 1; if (y == null) return -1;
      return (x > y ? 1 : x < y ? -1 : 0) * sortDir;
    }).forEach((r) => {
      const row = document.createElement("tr");
      cols.forEach(([k, , num]) => {
        const td = document.createElement("td"); if (num) td.className = "num";
        if (k === "id") { const a = document.createElement("a"); a.href = storyHref(r.id); a.textContent = r.id; td.appendChild(a); }
        else if (k === "score8" || k === "score6") td.textContent = r[k] == null ? "not scored" : r[k].toFixed(1);
        else td.textContent = val(r, k);
        row.appendChild(td);
      });
      tbody.appendChild(row);
    });
  }

  function render() {
    const s = state();
    const rows = selection(s);
    renderStats(rows.map((r) => scoreOf(r, s.version)).filter((x) => x != null), rows.length);
    renderDots(rows, s.version);
    renderGroups(rows, s.version, s.split);
    renderItems(rows, s.version);
    renderTable(rows, s.version);
  }

  fetch(root.dataset.src).then((r) => r.json()).then((d) => {
    DATA = d;
    form.addEventListener("change", render);
    document.getElementById("split").addEventListener("change", render);
    let t; addEventListener("resize", () => { clearTimeout(t); t = setTimeout(render, 150); });
    render();
  });
})();
