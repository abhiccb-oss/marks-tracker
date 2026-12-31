/* =========================================================
   Marks Tracker Pro — Zero-Dependency Interactive SVG Charts
   Made by Abhishek Singh
   ========================================================= */

(function (global) {
  const PALETTE = [
    "#2456c4", "#0f9f6e", "#7c3aed", "#d97706", "#e11d48",
    "#0891b2", "#4f46e5", "#16a34a", "#c026d3", "#ea580c",
    "#0284c7", "#65a30d"
  ];

  const SVG_NS = "http://www.w3.org/2000/svg";

  function el(tag, attrs = {}, parent = null) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, v);
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  function themeColors() {
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    return {
      text: dark ? "#cbd5e1" : "#4e5d78",
      textStrong: dark ? "#f1f5f9" : "#161d2f",
      grid: dark ? "rgba(148,163,184,0.16)" : "rgba(100,116,139,0.16)",
      axis: dark ? "rgba(148,163,184,0.3)" : "rgba(100,116,139,0.3)",
      primary: dark ? "#5b8cff" : "#2456c4",
      indigo: dark ? "#9287ff" : "#5b4bdb",
      emerald: dark ? "#34d399" : "#0f9f6e",
      amber: dark ? "#fbbf24" : "#d97706",
      danger: dark ? "#f87171" : "#dc2626",
      surface: dark ? "#1a2640" : "#edf2f9"
    };
  }

  function getTooltip() {
    return document.getElementById("chartTooltip");
  }

  function showTooltip(evt, title, rows) {
    const tt = getTooltip();
    if (!tt) return;
    tt.innerHTML =
      `<strong>${escapeHtml(title)}</strong>` +
      rows.map(([k, v]) => `<div class="tt-row"><span>${escapeHtml(k)}</span><b>${escapeHtml(String(v))}</b></div>`).join("");
    tt.hidden = false;
    moveTooltip(evt);
  }

  function moveTooltip(evt) {
    const tt = getTooltip();
    if (!tt || tt.hidden) return;
    const pad = 14;
    let x = evt.clientX + pad;
    let y = evt.clientY + pad;
    const rect = tt.getBoundingClientRect();
    if (x + rect.width > window.innerWidth - 8) x = evt.clientX - rect.width - pad;
    if (y + rect.height > window.innerHeight - 8) y = evt.clientY - rect.height - pad;
    tt.style.left = Math.max(8, x) + "px";
    tt.style.top = Math.max(8, y) + "px";
  }

  function hideTooltip() {
    const tt = getTooltip();
    if (tt) tt.hidden = true;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function setEmpty(container, message) {
    container.innerHTML = `<div class="chart-empty">${escapeHtml(message)}</div>`;
  }

  function shortLabel(name, maxLen) {
    return name.length > maxLen ? name.slice(0, maxLen - 1) + "…" : name;
  }

  function barColor(marks, passMark, c) {
    if (marks < passMark) return c.danger;
    if (marks >= 90) return c.indigo;
    if (marks >= 75) return c.emerald;
    if (marks >= 60) return c.primary;
    return c.amber;
  }

  /* ---------------------------------------------------------
     1. BAR CHART (with Avg & Pass lines)
     --------------------------------------------------------- */
  function renderBarChart(container, students, options = {}) {
    if (!container) return;
    if (!students.length) return setEmpty(container, "Add students to view marks chart.");

    const { passMark = 40, avg = 0, compact = false, onSelect = null, getGrade = () => "" } = options;
    const c = themeColors();
    const W = compact ? 420 : Math.max(620, students.length * 60 + 80);
    const H = compact ? 235 : 290;
    const pad = { top: 24, right: 20, bottom: compact ? 44 : 52, left: 40 };
    const iw = W - pad.left - pad.right;
    const ih = H - pad.top - pad.bottom;

    container.innerHTML = "";
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Student marks bar chart" }, container);

    // Y grid lines
    for (let v = 0; v <= 100; v += 25) {
      const y = pad.top + ih - (v / 100) * ih;
      el("line", { x1: pad.left, x2: W - pad.right, y1: y, y2: y, stroke: c.grid, "stroke-width": 1 }, svg);
      const t = el("text", { x: pad.left - 8, y: y + 4, "text-anchor": "end", fill: c.text, "font-size": 10.5 }, svg);
      t.textContent = v;
    }

    // Bars
    const step = iw / students.length;
    const barW = Math.min(compact ? 38 : 44, step * 0.62);
    const sortedVals = [...students].map(s => s.marks).sort((a, b) => a - b);

    students.forEach((s, i) => {
      const x = pad.left + i * step + (step - barW) / 2;
      const bh = (Math.max(0, Math.min(100, s.marks)) / 100) * ih;
      const y = pad.top + ih - bh;
      const fill = barColor(s.marks, passMark, c);

      // Subtle track
      el("rect", {
        x, y: pad.top, width: barW, height: ih, rx: 6,
        fill: c.grid, opacity: 0.35
      }, svg);

      const bar = el("rect", {
        x, y, width: barW, height: Math.max(bh, 2), rx: 6,
        fill, style: onSelect ? "cursor:pointer;transition:opacity .15s" : "transition:opacity .15s"
      }, svg);

      // Value label
      const valText = el("text", {
        x: x + barW / 2, y: Math.max(pad.top + 10, y - 5),
        "text-anchor": "middle", fill: c.textStrong, "font-size": compact ? 10 : 11, "font-weight": 600
      }, svg);
      valText.textContent = s.marks;

      // X label
      const maxChars = students.length > 9 ? 6 : compact ? 7 : 10;
      const lbl = el("text", {
        x: x + barW / 2, y: pad.top + ih + 17,
        "text-anchor": "middle", fill: c.text, "font-size": compact ? 10 : 11
      }, svg);
      lbl.textContent = shortLabel(s.name, maxChars);

      const belowCount = sortedVals.filter(v => v <= s.marks).length;
      const percentile = Math.round((belowCount / students.length) * 100);
      const diff = (s.marks - avg).toFixed(1);

      bar.addEventListener("mouseenter", (e) => {
        bar.setAttribute("opacity", "0.82");
        showTooltip(e, s.name, [
          ["Marks", `${s.marks} / 100`],
          ["Grade", getGrade(s.marks)],
          ["Status", s.marks >= passMark ? "Pass" : "Fail"],
          ["vs Average", `${diff >= 0 ? "+" : ""}${diff}`],
          ["Percentile", `${percentile}th`]
        ]);
      });
      bar.addEventListener("mousemove", moveTooltip);
      bar.addEventListener("mouseleave", () => { bar.setAttribute("opacity", "1"); hideTooltip(); });
      if (onSelect) bar.addEventListener("click", () => onSelect(s.id));
    });

    // Pass threshold line
    const passY = pad.top + ih - (passMark / 100) * ih;
    el("line", {
      x1: pad.left, x2: W - pad.right, y1: passY, y2: passY,
      stroke: c.danger, "stroke-width": 1.6, "stroke-dasharray": "5 4"
    }, svg);
    const passLbl = el("text", {
      x: W - pad.right, y: passY - 4, "text-anchor": "end",
      fill: c.danger, "font-size": 9.5, "font-weight": 600
    }, svg);
    passLbl.textContent = `Pass ${passMark}`;

    // Average line
    const avgY = pad.top + ih - (avg / 100) * ih;
    el("line", {
      x1: pad.left, x2: W - pad.right, y1: avgY, y2: avgY,
      stroke: c.primary, "stroke-width": 1.8, "stroke-dasharray": "2 3"
    }, svg);
    const avgLbl = el("text", {
      x: pad.left + 4, y: Math.max(pad.top + 9, avgY - 4), "text-anchor": "start",
      fill: c.primary, "font-size": 9.5, "font-weight": 600
    }, svg);
    avgLbl.textContent = `Avg ${Number(avg).toFixed(1)}`;
  }

  /* ---------------------------------------------------------
     2. MULTI-ASSESSMENT TREND LINE CHART
     --------------------------------------------------------- */
  function renderTrendChart(container, students, labels, options = {}) {
    if (!container) return;
    if (!students.length) return setEmpty(container, "Add students to view score trends.");

    const { mode = "summary", passMark = 40, hiddenIds = new Set(), maxLines = 10 } = options;
    const c = themeColors();
    const W = 740;
    const H = 265;
    const pad = { top: 24, right: 26, bottom: 38, left: 42 };
    const iw = W - pad.left - pad.right;
    const ih = H - pad.top - pad.bottom;

    container.innerHTML = "";
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Score trend line chart" }, container);

    const xOf = (i) => pad.left + (labels.length > 1 ? (i / (labels.length - 1)) * iw : iw / 2);
    const yOf = (v) => pad.top + ih - (Math.max(0, Math.min(100, v)) / 100) * ih;

    // Grid
    for (let v = 0; v <= 100; v += 25) {
      const y = yOf(v);
      el("line", { x1: pad.left, x2: W - pad.right, y1: y, y2: y, stroke: c.grid }, svg);
      const t = el("text", { x: pad.left - 8, y: y + 4, "text-anchor": "end", fill: c.text, "font-size": 10.5 }, svg);
      t.textContent = v;
    }

    // Pass mark reference
    const passY = yOf(passMark);
    el("line", {
      x1: pad.left, x2: W - pad.right, y1: passY, y2: passY,
      stroke: c.danger, "stroke-width": 1.2, "stroke-dasharray": "4 4", opacity: 0.75
    }, svg);

    // X axis labels
    labels.forEach((lbl, i) => {
      const t = el("text", { x: xOf(i), y: H - 12, "text-anchor": "middle", fill: c.text, "font-size": 11, "font-weight": 500 }, svg);
      t.textContent = lbl;
    });

    if (mode === "summary") {
      const avgs = labels.map((_, i) => students.reduce((a, s) => a + (s.history?.[i] ?? s.marks), 0) / students.length);
      const maxs = labels.map((_, i) => Math.max(...students.map(s => s.history?.[i] ?? s.marks)));
      const mins = labels.map((_, i) => Math.min(...students.map(s => s.history?.[i] ?? s.marks)));

      // Min-max shaded band
      const upper = maxs.map((v, i) => `${xOf(i)},${yOf(v)}`).join(" ");
      const lower = mins.slice().reverse().map((v, i) => `${xOf(labels.length - 1 - i)},${yOf(v)}`).join(" ");
      el("polygon", { points: `${upper} ${lower}`, fill: c.primary, opacity: 0.12 }, svg);

      // Lines
      const drawSeries = (vals, color, dash, width, name) => {
        const d = vals.map((v, i) => `${i === 0 ? "M" : "L"}${xOf(i)},${yOf(v)}`).join(" ");
        el("path", { d, fill: "none", stroke: color, "stroke-width": width, "stroke-dasharray": dash || "", "stroke-linejoin": "round", "stroke-linecap": "round" }, svg);
        vals.forEach((v, i) => {
          const dot = el("circle", { cx: xOf(i), cy: yOf(v), r: width > 2 ? 5 : 3.5, fill: color, stroke: "#fff", "stroke-width": 1.5, style: "cursor:pointer" }, svg);
          dot.addEventListener("mouseenter", (e) => showTooltip(e, `${name} — ${labels[i]}`, [
            ["Score", v.toFixed(1)],
            ["Class Min / Max", `${mins[i]} / ${maxs[i]}`],
            ["Class Avg", avgs[i].toFixed(1)]
          ]));
          dot.addEventListener("mousemove", moveTooltip);
          dot.addEventListener("mouseleave", hideTooltip);
        });
      };

      drawSeries(maxs, c.emerald, "4 3", 1.8, "Highest");
      drawSeries(mins, c.danger, "4 3", 1.8, "Lowest");
      drawSeries(avgs, c.primary, "", 3, "Class Average");

      // Direct inline legend
      const legendItems = [["Class Avg", c.primary], ["Highest", c.emerald], ["Lowest", c.danger]];
      legendItems.forEach(([txt, col], idx) => {
        const lx = pad.left + idx * 96;
        el("circle", { cx: lx + 5, cy: 10, r: 4, fill: col }, svg);
        const t = el("text", { x: lx + 14, y: 13.5, fill: c.text, "font-size": 10.5, "font-weight": 500 }, svg);
        t.textContent = txt;
      });
    } else {
      const shown = students.filter(s => !hiddenIds.has(s.id)).slice(0, maxLines);
      if (!shown.length) return setEmpty(container, "Select at least one student pill above to display trend lines.");

      shown.forEach((s, idx) => {
        const color = PALETTE[students.findIndex(item => item.id === s.id) % PALETTE.length];
        const vals = labels.map((_, i) => s.history?.[i] ?? s.marks);
        const d = vals.map((v, i) => `${i === 0 ? "M" : "L"}${xOf(i)},${yOf(v)}`).join(" ");
        el("path", { d, fill: "none", stroke: color, "stroke-width": 2.4, "stroke-linejoin": "round", "stroke-linecap": "round", opacity: 0.92 }, svg);

        vals.forEach((v, i) => {
          const prev = i > 0 ? vals[i - 1] : v;
          const delta = v - prev;
          const dot = el("circle", { cx: xOf(i), cy: yOf(v), r: 4, fill: color, stroke: "#fff", "stroke-width": 1.3, style: "cursor:pointer" }, svg);
          dot.addEventListener("mouseenter", (e) => showTooltip(e, `${s.name} — ${labels[i]}`, [
            ["Score", v],
            ["Change", i === 0 ? "Baseline" : `${delta >= 0 ? "+" : ""}${delta}`],
            ["Final Marks", s.marks]
          ]));
          dot.addEventListener("mousemove", moveTooltip);
          dot.addEventListener("mouseleave", hideTooltip);
        });
      });
    }
  }

  /* ---------------------------------------------------------
     3. PASS VS FAIL DONUT CHART
     --------------------------------------------------------- */
  function renderDonutChart(container, passed, failed) {
    if (!container) return;
    const total = passed + failed;
    if (!total) return setEmpty(container, "No students yet.");

    const c = themeColors();
    const passPct = Math.round((passed / total) * 100);
    const W = 320, H = 190;
    const cx = 100, cy = 95, r = 64, stroke = 20;
    const circ = 2 * Math.PI * r;
    const passLen = (passed / total) * circ;
    const failLen = (failed / total) * circ;

    container.innerHTML = "";
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Pass vs Fail donut chart" }, container);

    // Base ring
    el("circle", { cx, cy, r, fill: "none", stroke: c.grid, "stroke-width": stroke }, svg);

    if (passed > 0) {
      const pArc = el("circle", {
        cx, cy, r, fill: "none", stroke: c.emerald, "stroke-width": stroke,
        "stroke-dasharray": `${passLen} ${circ}`,
        transform: `rotate(-90 ${cx} ${cy})`, style: "cursor:pointer"
      }, svg);
      pArc.addEventListener("mouseenter", (e) => showTooltip(e, "Passed", [["Students", passed], ["Share", `${passPct}%`]]));
      pArc.addEventListener("mousemove", moveTooltip);
      pArc.addEventListener("mouseleave", hideTooltip);
    }

    if (failed > 0) {
      const fArc = el("circle", {
        cx, cy, r, fill: "none", stroke: c.danger, "stroke-width": stroke,
        "stroke-dasharray": `${failLen} ${circ}`,
        "stroke-dashoffset": -passLen,
        transform: `rotate(-90 ${cx} ${cy})`, style: "cursor:pointer"
      }, svg);
      fArc.addEventListener("mouseenter", (e) => showTooltip(e, "Needs Support (Fail)", [["Students", failed], ["Share", `${100 - passPct}%`]]));
      fArc.addEventListener("mousemove", moveTooltip);
      fArc.addEventListener("mouseleave", hideTooltip);
    }

    const big = el("text", { x: cx, y: cy + 3, "text-anchor": "middle", fill: c.textStrong, "font-size": 24, "font-weight": 700 }, svg);
    big.textContent = `${passPct}%`;
    const sub = el("text", { x: cx, y: cy + 20, "text-anchor": "middle", fill: c.text, "font-size": 10.5 }, svg);
    sub.textContent = "Pass rate";

    // Side legend
    const items = [
      { label: "Passed", val: passed, pct: passPct, color: c.emerald, y: 74 },
      { label: "Fail", val: failed, pct: 100 - passPct, color: c.danger, y: 118 }
    ];
    items.forEach(it => {
      el("rect", { x: 194, y: it.y - 10, width: 12, height: 12, rx: 3, fill: it.color }, svg);
      const t1 = el("text", { x: 213, y: it.y, fill: c.text, "font-size": 11.5 }, svg);
      t1.textContent = it.label;
      const t2 = el("text", { x: 213, y: it.y + 17, fill: c.textStrong, "font-size": 13, "font-weight": 700 }, svg);
      t2.textContent = `${it.val} (${it.pct}%)`;
    });
  }

  /* ---------------------------------------------------------
     4. GRADE DISTRIBUTION HISTOGRAM
     --------------------------------------------------------- */
  function renderHistogram(container, buckets) {
    if (!container) return;
    const total = buckets.reduce((a, b) => a + b.count, 0);
    if (!total) return setEmpty(container, "No grade data available.");

    const c = themeColors();
    const maxCount = Math.max(1, ...buckets.map(b => b.count));
    const W = 440, H = 230;
    const pad = { top: 24, right: 16, bottom: 44, left: 34 };
    const iw = W - pad.left - pad.right;
    const ih = H - pad.top - pad.bottom;

    container.innerHTML = "";
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Grade distribution chart" }, container);

    el("line", { x1: pad.left, x2: W - pad.right, y1: pad.top + ih, y2: pad.top + ih, stroke: c.axis }, svg);
    const step = iw / buckets.length;
    const bw = Math.min(46, step * 0.64);

    buckets.forEach((b, i) => {
      const x = pad.left + i * step + (step - bw) / 2;
      const bh = (b.count / maxCount) * ih;
      const y = pad.top + ih - bh;

      const r = el("rect", {
        x, y, width: bw, height: Math.max(bh, b.count ? 4 : 2), rx: 6,
        fill: b.color, opacity: b.count ? 1 : 0.25, style: "cursor:pointer"
      }, svg);

      const vt = el("text", { x: x + bw / 2, y: y - 5, "text-anchor": "middle", fill: c.textStrong, "font-size": 11, "font-weight": 600 }, svg);
      vt.textContent = b.count;

      const lt = el("text", { x: x + bw / 2, y: pad.top + ih + 16, "text-anchor": "middle", fill: c.textStrong, "font-size": 11, "font-weight": 600 }, svg);
      lt.textContent = b.label;
      const rt = el("text", { x: x + bw / 2, y: pad.top + ih + 30, "text-anchor": "middle", fill: c.text, "font-size": 9 }, svg);
      rt.textContent = b.range;

      r.addEventListener("mouseenter", (e) => showTooltip(e, `Grade ${b.label} (${b.range})`, [
        ["Students", b.count],
        ["Share", `${Math.round((b.count / total) * 100)}%`]
      ]));
      r.addEventListener("mousemove", moveTooltip);
      r.addEventListener("mouseleave", hideTooltip);
    });
  }

  /* ---------------------------------------------------------
     5. DEVIATION FROM CLASS AVERAGE (DIVERGING BARS)
     --------------------------------------------------------- */
  function renderDeviationChart(container, students, avg) {
    if (!container) return;
    if (!students.length) return setEmpty(container, "Add students to analyze deviations.");

    const c = themeColors();
    const sorted = [...students].sort((a, b) => (b.marks - avg) - (a.marks - avg));
    const maxAbs = Math.max(10, ...sorted.map(s => Math.abs(s.marks - avg)));
    const rowH = 26;
    const W = 720;
    const H = Math.max(200, sorted.length * rowH + 46);
    const pad = { top: 22, right: 32, bottom: 24, left: 112 };
    const iw = W - pad.left - pad.right;
    const zeroX = pad.left + iw / 2;

    container.innerHTML = "";
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Deviation from average chart" }, container);

    el("line", { x1: zeroX, x2: zeroX, y1: pad.top - 6, y2: H - pad.bottom, stroke: c.axis, "stroke-width": 1.6 }, svg);
    const zLbl = el("text", { x: zeroX, y: 12, "text-anchor": "middle", fill: c.primary, "font-size": 10.5, "font-weight": 600 }, svg);
    zLbl.textContent = `Mean (${avg.toFixed(1)})`;

    sorted.forEach((s, i) => {
      const y = pad.top + i * rowH;
      const diff = s.marks - avg;
      const len = (Math.abs(diff) / maxAbs) * (iw / 2 - 22);
      const bx = diff >= 0 ? zeroX : zeroX - len;
      const col = diff >= 0 ? c.emerald : c.danger;

      const nm = el("text", { x: pad.left - 10, y: y + 14, "text-anchor": "end", fill: c.textStrong, "font-size": 11, "font-weight": 500 }, svg);
      nm.textContent = shortLabel(s.name, 14);

      el("line", { x1: pad.left, x2: W - pad.right, y1: y + 10, y2: y + 10, stroke: c.grid, "stroke-width": 1 }, svg);

      const bar = el("rect", { x: bx, y: y + 3, width: Math.max(len, 2), height: 14, rx: 4, fill: col, style: "cursor:pointer" }, svg);

      const val = el("text", {
        x: diff >= 0 ? bx + len + 5 : bx - 5,
        y: y + 14,
        "text-anchor": diff >= 0 ? "start" : "end",
        fill: col, "font-size": 10.5, "font-weight": 600
      }, svg);
      val.textContent = `${diff >= 0 ? "+" : ""}${diff.toFixed(1)}`;

      bar.addEventListener("mouseenter", (e) => showTooltip(e, s.name, [
        ["Marks", s.marks],
        ["Class Mean", avg.toFixed(1)],
        ["Difference", `${diff >= 0 ? "+" : ""}${diff.toFixed(1)}`]
      ]));
      bar.addEventListener("mousemove", moveTooltip);
      bar.addEventListener("mouseleave", hideTooltip);
    });
  }

  /* ---------------------------------------------------------
     6. BOX & STRIP PLOT
     --------------------------------------------------------- */
  function renderBoxPlot(container, students, quartiles, passMark) {
    if (!container) return;
    if (!students.length) return setEmpty(container, "No scores to plot.");

    const c = themeColors();
    const { min, q1, median, q3, max } = quartiles;
    const W = 440, H = 175;
    const pad = { left: 26, right: 26 };
    const iw = W - pad.left - pad.right;
    const xOf = (v) => pad.left + (v / 100) * iw;
    const cy = 78;

    container.innerHTML = "";
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Score distribution box and strip plot" }, container);

    // Axis ticks
    for (let v = 0; v <= 100; v += 20) {
      const x = xOf(v);
      el("line", { x1: x, x2: x, y1: 24, y2: 126, stroke: c.grid }, svg);
      const t = el("text", { x, y: 146, "text-anchor": "middle", fill: c.text, "font-size": 10.5 }, svg);
      t.textContent = v;
    }

    // Pass mark line
    el("line", { x1: xOf(passMark), x2: xOf(passMark), y1: 20, y2: 128, stroke: c.danger, "stroke-dasharray": "4 3", "stroke-width": 1.4 }, svg);

    // Whiskers
    el("line", { x1: xOf(min), x2: xOf(max), y1: cy, y2: cy, stroke: c.primary, "stroke-width": 2.2 }, svg);
    el("line", { x1: xOf(min), x2: xOf(min), y1: cy - 16, y2: cy + 16, stroke: c.primary, "stroke-width": 2.2 }, svg);
    el("line", { x1: xOf(max), x2: xOf(max), y1: cy - 16, y2: cy + 16, stroke: c.primary, "stroke-width": 2.2 }, svg);

    // IQR Box
    el("rect", {
      x: xOf(q1), y: cy - 26, width: Math.max(4, xOf(q3) - xOf(q1)), height: 52, rx: 6,
      fill: c.primary, "fill-opacity": 0.18, stroke: c.primary, "stroke-width": 2
    }, svg);

    // Median
    el("line", { x1: xOf(median), x2: xOf(median), y1: cy - 26, y2: cy + 26, stroke: c.indigo, "stroke-width": 3 }, svg);
    const ml = el("text", { x: xOf(median), y: cy - 34, "text-anchor": "middle", fill: c.indigo, "font-size": 10.5, "font-weight": 700 }, svg);
    ml.textContent = `Med ${median}`;

    // Strip dots
    students.forEach((s, i) => {
      const jitter = ((i * 37) % 24) - 12;
      const dot = el("circle", {
        cx: xOf(s.marks), cy: cy + jitter, r: 4.5,
        fill: s.marks >= passMark ? c.emerald : c.danger, stroke: "#fff", "stroke-width": 1.2, style: "cursor:pointer"
      }, svg);
      dot.addEventListener("mouseenter", (e) => showTooltip(e, s.name, [["Marks", s.marks], ["Status", s.marks >= passMark ? "Pass" : "Fail"]]));
      dot.addEventListener("mousemove", moveTooltip);
      dot.addEventListener("mouseleave", hideTooltip);
    });
  }

  /* ---------------------------------------------------------
     7. SUBJECT / BATCH AVERAGES (HORIZONTAL BAR)
     --------------------------------------------------------- */
  function renderSubjectChart(container, groups) {
    if (!container) return;
    if (!groups.length) return setEmpty(container, "Assign subject tags to see grouped averages.");

    const c = themeColors();
    const rowH = 34;
    const W = 440;
    const H = Math.max(190, groups.length * rowH + 36);
    const pad = { top: 16, right: 48, bottom: 20, left: 86 };
    const iw = W - pad.left - pad.right;

    container.innerHTML = "";
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Subject average marks chart" }, container);

    groups.forEach((g, i) => {
      const y = pad.top + i * rowH;
      const col = PALETTE[i % PALETTE.length];
      const lbl = el("text", { x: pad.left - 8, y: y + 16, "text-anchor": "end", fill: c.textStrong, "font-size": 11, "font-weight": 500 }, svg);
      lbl.textContent = shortLabel(g.subject, 12);

      el("rect", { x: pad.left, y: y + 3, width: iw, height: 18, rx: 6, fill: c.grid }, svg);
      const bar = el("rect", { x: pad.left, y: y + 3, width: Math.max(4, (g.avg / 100) * iw), height: 18, rx: 6, fill: col, style: "cursor:pointer" }, svg);

      const vt = el("text", { x: pad.left + iw + 8, y: y + 16, fill: c.textStrong, "font-size": 11, "font-weight": 600 }, svg);
      vt.textContent = g.avg.toFixed(1);

      bar.addEventListener("mouseenter", (e) => showTooltip(e, g.subject, [
        ["Average", g.avg.toFixed(1)],
        ["Students", g.count],
        ["Highest", g.max],
        ["Pass Rate", `${g.passRate}%`]
      ]));
      bar.addEventListener("mousemove", moveTooltip);
      bar.addEventListener("mouseleave", hideTooltip);
    });
  }

  /* ---------------------------------------------------------
     8. STUDENT COMPARISON CHART (MULTI-LINE)
     --------------------------------------------------------- */
  function renderCompareChart(container, selected, labels) {
    if (!container) return;
    if (!selected.length) return setEmpty(container, "Pick at least 1 student above to compare.");
    renderTrendChart(container, selected, labels, { mode: "students", passMark: 40, hiddenIds: new Set(), maxLines: 5 });
    // Add simple inline legend below SVG
    const leg = document.createElement("div");
    leg.className = "chart-legend-pills";
    leg.style.marginTop = "8px";
    leg.style.marginBottom = "0";
    selected.forEach((s, i) => {
      const pill = document.createElement("span");
      pill.className = "legend-pill";
      pill.innerHTML = `<span class="legend-swatch" style="background:${PALETTE[i % PALETTE.length]}"></span>${escapeHtml(s.name)} (${s.marks})`;
      leg.appendChild(pill);
    });
    container.appendChild(leg);
  }

  /* ---------------------------------------------------------
     9. WHAT-IF SIMULATION COMPARISON BAR CHART
     --------------------------------------------------------- */
  function renderSimChart(container, realStats, simStats) {
    if (!container) return;
    const c = themeColors();
    const metrics = [
      { label: "Average", real: realStats.avg, sim: simStats.avg },
      { label: "Pass Rate %", real: realStats.passRate, sim: simStats.passRate },
      { label: "Distinction %", real: realStats.distRate, sim: simStats.distRate }
    ];
    const W = 500, H = 185;
    const pad = { top: 24, right: 20, bottom: 34, left: 36 };
    const iw = W - pad.left - pad.right;
    const ih = H - pad.top - pad.bottom;

    container.innerHTML = "";
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "What-if simulation comparison" }, container);

    for (let v = 0; v <= 100; v += 50) {
      const y = pad.top + ih - (v / 100) * ih;
      el("line", { x1: pad.left, x2: W - pad.right, y1: y, y2: y, stroke: c.grid }, svg);
      const t = el("text", { x: pad.left - 6, y: y + 4, "text-anchor": "end", fill: c.text, "font-size": 10 }, svg);
      t.textContent = v;
    }

    const step = iw / metrics.length;
    const bw = 34;

    metrics.forEach((m, i) => {
      const gx = pad.left + i * step + step / 2;
      const rh = (m.real / 100) * ih;
      const sh = (m.sim / 100) * ih;

      const r1 = el("rect", { x: gx - bw - 4, y: pad.top + ih - rh, width: bw, height: Math.max(rh, 2), rx: 5, fill: c.text, opacity: 0.45 }, svg);
      const r2 = el("rect", { x: gx + 4, y: pad.top + ih - sh, width: bw, height: Math.max(sh, 2), rx: 5, fill: c.primary }, svg);

      const t1 = el("text", { x: gx - bw / 2 - 4, y: pad.top + ih - rh - 4, "text-anchor": "middle", fill: c.text, "font-size": 10, "font-weight": 600 }, svg);
      t1.textContent = m.real.toFixed(m.label === "Average" ? 1 : 0);
      const t2 = el("text", { x: gx + bw / 2 + 4, y: pad.top + ih - sh - 4, "text-anchor": "middle", fill: c.primary, "font-size": 10, "font-weight": 700 }, svg);
      t2.textContent = m.sim.toFixed(m.label === "Average" ? 1 : 0);

      const lbl = el("text", { x: gx, y: H - 10, "text-anchor": "middle", fill: c.textStrong, "font-size": 11, "font-weight": 500 }, svg);
      lbl.textContent = m.label;

      [r1, r2].forEach((node) => {
        node.addEventListener("mouseenter", (e) => showTooltip(e, m.label, [
          ["Current", m.real.toFixed(1)],
          ["Simulated", m.sim.toFixed(1)],
          ["Delta", `${m.sim - m.real >= 0 ? "+" : ""}${(m.sim - m.real).toFixed(1)}`]
        ]));
        node.addEventListener("mousemove", moveTooltip);
        node.addEventListener("mouseleave", hideTooltip);
      });
    });

    // Legend
    el("rect", { x: W - 154, y: 6, width: 10, height: 10, rx: 2, fill: c.text, opacity: 0.45 }, svg);
    el("text", { x: W - 140, y: 15, fill: c.text, "font-size": 10.5 }, svg).textContent = "Current";
    el("rect", { x: W - 84, y: 6, width: 10, height: 10, rx: 2, fill: c.primary }, svg);
    el("text", { x: W - 70, y: 15, fill: c.text, "font-size": 10.5 }, svg).textContent = "Simulated";
  }

  global.MTCharts = {
    PALETTE,
    renderBarChart,
    renderTrendChart,
    renderDonutChart,
    renderHistogram,
    renderDeviationChart,
    renderBoxPlot,
    renderSubjectChart,
    renderCompareChart,
    renderSimChart
  };
})(window);
