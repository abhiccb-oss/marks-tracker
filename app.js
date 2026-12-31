/* =========================================================
   Marks Tracker Pro — Core Logic, Analytics & UI Controller
   Core built with reduce, some, every, map, filter, sort, find
   Made by Abhishek Singh
   ========================================================= */

(() => {
  const STORAGE_KEY = "marks_tracker_pro_v1";
  const THEME_KEY = "marks_tracker_pro_theme";
  const LABELS = ["Test 1", "Test 2", "Test 3", "Midterm", "Final"];

  const PRESETS = {
    default: [
      { id: 1, name: "Asha",  marks: 88, subject: "CS",   roll: "TYCS-01", note: "Consistent performer", history: [78, 82, 85, 86, 88] },
      { id: 2, name: "Ravi",  marks: 54, subject: "Math", roll: "TYCS-02", note: "Improving steadily",   history: [44, 48, 50, 52, 54] },
      { id: 3, name: "Neha",  marks: 93, subject: "CS",   roll: "TYCS-03", note: "Class topper",         history: [86, 88, 90, 91, 93] },
      { id: 4, name: "Karan", marks: 35, subject: "DSA",  roll: "TYCS-04", note: "Needs extra practice", history: [42, 38, 36, 33, 35] }
    ],
    class12: [
      { id: 1,  name: "Asha",    marks: 88, subject: "CS",      roll: "TYCS-01", note: "Strong fundamentals",  history: [76, 80, 84, 86, 88] },
      { id: 2,  name: "Ravi",    marks: 54, subject: "Math",    roll: "TYCS-02", note: "Steady progress",      history: [42, 46, 49, 51, 54] },
      { id: 3,  name: "Neha",    marks: 93, subject: "CS",      roll: "TYCS-03", note: "Top scorer",           history: [85, 87, 90, 92, 93] },
      { id: 4,  name: "Karan",   marks: 35, subject: "DSA",     roll: "TYCS-04", note: "Needs mentoring",      history: [40, 38, 34, 32, 35] },
      { id: 5,  name: "Priya",   marks: 79, subject: "DBMS",    roll: "TYCS-05", note: "Great lab work",       history: [68, 72, 74, 77, 79] },
      { id: 6,  name: "Vikram",  marks: 66, subject: "Web Dev", roll: "TYCS-06", note: "Creative projects",    history: [58, 60, 62, 65, 66] },
      { id: 7,  name: "Sneha",   marks: 84, subject: "DSA",     roll: "TYCS-07", note: "Sharp problem solver", history: [70, 74, 78, 81, 84] },
      { id: 8,  name: "Arjun",   marks: 47, subject: "Math",    roll: "TYCS-08", note: "Borderline, improving",history: [34, 39, 41, 44, 47] },
      { id: 9,  name: "Meera",   marks: 96, subject: "Web Dev", roll: "TYCS-09", note: "Outstanding consistency",history: [90, 92, 94, 95, 96] },
      { id: 10, name: "Rohan",   marks: 28, subject: "DBMS",    roll: "TYCS-10", note: "Attendance issue",     history: [38, 35, 33, 30, 28] },
      { id: 11, name: "Divya",   marks: 72, subject: "CS",      roll: "TYCS-11", note: "Participates actively",history: [65, 67, 69, 71, 72] },
      { id: 12, name: "Siddharth",marks: 61,subject: "DSA",     roll: "TYCS-12", note: "Good recovery",        history: [45, 50, 54, 58, 61] }
    ],
    high: [
      { id: 1, name: "Ananya", marks: 95, subject: "CS",      roll: "H-01", note: "Gold medalist track", history: [89, 91, 93, 94, 95] },
      { id: 2, name: "Kabir",  marks: 86, subject: "DSA",     roll: "H-02", note: "Consistent",          history: [79, 81, 83, 85, 86] },
      { id: 3, name: "Ishita", marks: 91, subject: "Web Dev", roll: "H-03", note: "Creative UI skills",  history: [83, 86, 88, 90, 91] },
      { id: 4, name: "Dev",    marks: 78, subject: "Math",    roll: "H-04", note: "Solid distinction",   history: [72, 74, 75, 76, 78] },
      { id: 5, name: "Tanvi",  marks: 82, subject: "DBMS",    roll: "H-05", note: "Strong SQL",          history: [76, 77, 79, 80, 82] }
    ],
    atRisk: [
      { id: 1, name: "Rahul",  marks: 26, subject: "Math", roll: "R-01", note: "Needs tutoring",   history: [34, 31, 29, 27, 26] },
      { id: 2, name: "Pooja",  marks: 38, subject: "DSA",  roll: "R-02", note: "Almost passing",   history: [29, 32, 34, 36, 38] },
      { id: 3, name: "Manish", marks: 33, subject: "CS",   roll: "R-03", note: "Needs revision",   history: [30, 32, 31, 32, 33] },
      { id: 4, name: "Kavya",  marks: 45, subject: "DBMS", roll: "R-04", note: "Recovered well",   history: [31, 35, 39, 42, 45] },
      { id: 5, name: "Nikhil", marks: 22, subject: "Math", roll: "R-05", note: "Urgent support",   history: [28, 25, 24, 23, 22] }
    ]
  };

  /* ---------------------------------------------------------
     STATE
     --------------------------------------------------------- */
  let students = [];
  let PASS = 40;
  let editId = null;
  let activeFilter = "all";
  let activeSubject = "all";
  let activeTab = "overview";
  let overviewTrendMode = "summary";
  let analyticsTrendMode = "students";
  let barSortMode = "current";
  let hiddenTrendIds = new Set();
  let compareIds = [];
  let modalStudentId = null;
  let undoStack = [];

  /* ---------------------------------------------------------
     DOM REFERENCES
     --------------------------------------------------------- */
  const form = document.getElementById("form");
  const nameInput = document.getElementById("name");
  const marksInput = document.getElementById("marks");
  const subjectInput = document.getElementById("subjectInput");
  const rollInput = document.getElementById("rollInput");
  const noteInput = document.getElementById("noteInput");
  const saveBtn = document.getElementById("saveBtn");
  const cancelBtn = document.getElementById("cancelBtn");
  const errorEl = document.getElementById("error");
  const searchEl = document.getElementById("search");
  const clearSearchBtn = document.getElementById("clearSearchBtn");
  const list = document.getElementById("list");
  const subjectFilter = document.getElementById("subjectFilter");
  const passSlider = document.getElementById("passSlider");
  const passThreshold = document.getElementById("passThreshold");
  const undoBtn = document.getElementById("undoBtn");

  /* ---------------------------------------------------------
     STORAGE & HELPERS
     --------------------------------------------------------- */
  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function generateHistory(finalMarks) {
    const offsets = [-12, -8, -5, -2, 0];
    return offsets.map((off, idx) => {
      if (idx === 4) return finalMarks;
      const jitter = Math.round((Math.sin(finalMarks + idx * 1.7) * 4));
      return clamp(finalMarks + off + jitter, 0, 100);
    });
  }

  function normalizeStudent(raw, fallbackId) {
    const marks = clamp(Number(raw.marks) || 0, 0, 100);
    const hist = Array.isArray(raw.history) && raw.history.length === LABELS.length
      ? raw.history.map((v, i) => (i === 4 ? marks : clamp(Number(v) || 0, 0, 100)))
      : generateHistory(marks);
    return {
      id: raw.id ?? fallbackId ?? (Date.now() + Math.floor(Math.random() * 10000)),
      name: String(raw.name || "Student").trim(),
      marks,
      subject: String(raw.subject || "General").trim() || "General",
      roll: String(raw.roll || "").trim(),
      note: String(raw.note || "").trim(),
      history: hist
    };
  }

  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && Array.isArray(saved.students)) {
        students = saved.students.map((s, i) => normalizeStudent(s, i + 1));
        PASS = clamp(Number(saved.passMark ?? 40), 0, 100);
      } else {
        students = clone(PRESETS.default);
        PASS = 40;
      }
    } catch {
      students = clone(PRESETS.default);
      PASS = 40;
    }
    passSlider.value = Math.min(90, PASS);
    passThreshold.value = PASS;
    compareIds = students.slice(0, 3).map(s => s.id);

    const theme = localStorage.getItem(THEME_KEY) || "light";
    document.documentElement.setAttribute("data-theme", theme);
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ students, passMark: PASS }));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }

  function pushUndo(label) {
    undoStack.push({ label, students: clone(students), passMark: PASS });
    if (undoStack.length > 25) undoStack.shift();
    undoBtn.disabled = undoStack.length === 0;
  }

  function performUndo() {
    if (!undoStack.length) return;
    const prev = undoStack.pop();
    students = prev.students;
    PASS = prev.passMark;
    passSlider.value = Math.min(90, PASS);
    passThreshold.value = PASS;
    undoBtn.disabled = undoStack.length === 0;
    resetForm();
    saveState();
    render();
    showToast(`Undid: ${prev.label}`);
  }

  function getGrade(marks, pass = PASS) {
    if (marks < pass) return "F";
    if (marks >= 90) return "A+";
    if (marks >= 80) return "A";
    if (marks >= 70) return "B";
    if (marks >= 60) return "C";
    return "D";
  }

  function getTrendDelta(s) {
    if (!s.history || s.history.length < 2) return 0;
    return s.history[s.history.length - 1] - s.history[0];
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg, canUndo = false) {
    const wrap = document.getElementById("toastWrap");
    const t = document.createElement("div");
    t.className = "toast";
    t.innerHTML = `<span>${escapeHtml(msg)}</span>`;
    if (canUndo && undoStack.length) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = "Undo";
      btn.addEventListener("click", () => {
        performUndo();
        t.remove();
      });
      t.appendChild(btn);
    }
    wrap.appendChild(t);
    setTimeout(() => t.remove(), 3600);
  }

  /* ---------------------------------------------------------
     STATISTICS ENGINE (reduce, filter, some, every, map)
     --------------------------------------------------------- */
  function computeStats(arr, pass = PASS) {
    const total = arr.length;
    if (!total) {
      return {
        total: 0, sum: 0, avg: 0, median: 0, mode: "-",
        topper: null, lowest: null, range: 0, stdDev: 0,
        passedCount: 0, failCount: 0, passRate: 0,
        highCount: 0, distRate: 0,
        anyFail: false, allHigh: false, allPass: false,
        quartiles: { min: 0, q1: 0, median: 0, q3: 0, max: 0 },
        mostImproved: null, classTrend: 0,
        names: []
      };
    }

    // reduce: sum of all marks
    const sum = arr.reduce((acc, s) => acc + s.marks, 0);
    const avg = sum / total;

    // reduce: topper and lowest
    const topper = arr.reduce((best, s) => (s.marks > best.marks ? s : best));
    const lowest = arr.reduce((low, s) => (s.marks < low.marks ? s : low));

    // filter: pass / fail / distinction
    const passedCount = arr.filter(s => s.marks >= pass).length;
    const failCount = total - passedCount;
    const passRate = Math.round((passedCount / total) * 100);
    const highCount = arr.filter(s => s.marks >= 75).length;
    const distRate = Math.round((highCount / total) * 100);

    // Median & Quartiles
    const sorted = arr.map(s => s.marks).sort((a, b) => a - b);
    const quantile = (p) => {
      const pos = (sorted.length - 1) * p;
      const base = Math.floor(pos);
      const rest = pos - base;
      return sorted[base + 1] !== undefined
        ? Number((sorted[base] + rest * (sorted[base + 1] - sorted[base])).toFixed(1))
        : sorted[base];
    };
    const q1 = quantile(0.25);
    const median = quantile(0.5);
    const q3 = quantile(0.75);

    // Mode
    const freq = arr.reduce((map, s) => {
      map[s.marks] = (map[s.marks] || 0) + 1;
      return map;
    }, {});
    let maxFreq = 0, modeVal = "-";
    for (const [val, cnt] of Object.entries(freq)) {
      if (cnt > maxFreq) { maxFreq = cnt; modeVal = val; }
    }
    const mode = maxFreq > 1 ? `${modeVal} (×${maxFreq})` : "Unique";

    // Std Dev (population)
    const variance = arr.reduce((acc, s) => acc + Math.pow(s.marks - avg, 2), 0) / total;
    const stdDev = Math.sqrt(variance);

    // some / every
    const anyFail = arr.some(s => s.marks < pass);
    const allHigh = arr.every(s => s.marks >= 75);
    const allPass = arr.every(s => s.marks >= pass);

    // Trend metrics
    const mostImproved = arr.reduce((best, s) =>
      getTrendDelta(s) > getTrendDelta(best) ? s : best
    );
    const firstAvg = arr.reduce((a, s) => a + (s.history?.[0] ?? s.marks), 0) / total;
    const classTrend = avg - firstAvg;

    // map: array of just the names
    const names = arr.map(s => s.name);

    return {
      total, sum, avg, median, mode,
      topper, lowest,
      range: topper.marks - lowest.marks,
      stdDev,
      passedCount, failCount, passRate,
      highCount, distRate,
      anyFail, allHigh, allPass,
      quartiles: { min: sorted[0], q1, median, q3, max: sorted[sorted.length - 1] },
      mostImproved, classTrend,
      names
    };
  }

  function computeGradeBuckets(arr, pass = PASS) {
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    const defs = [
      { label: "A+", range: "90–100", test: m => m >= Math.max(90, pass), color: dark ? "#9287ff" : "#5b4bdb" },
      { label: "A",  range: "80–89",  test: m => m >= Math.max(80, pass) && m < 90, color: dark ? "#34d399" : "#0f9f6e" },
      { label: "B",  range: "70–79",  test: m => m >= Math.max(70, pass) && m < 80, color: dark ? "#5b8cff" : "#2456c4" },
      { label: "C",  range: "60–69",  test: m => m >= Math.max(60, pass) && m < 70, color: dark ? "#38bdf8" : "#0284c7" },
      { label: "D",  range: `${pass}–59`, test: m => m >= pass && m < 60, color: dark ? "#fbbf24" : "#d97706" },
      { label: "F",  range: `< ${pass}`,  test: m => m < pass, color: dark ? "#f87171" : "#dc2626" }
    ];
    return defs.map(d => ({
      label: d.label,
      range: d.range,
      color: d.color,
      count: arr.filter(s => d.test(s.marks)).length
    }));
  }

  function computeSubjectGroups(arr, pass = PASS) {
    const map = {};
    arr.forEach(s => {
      const subj = s.subject || "General";
      if (!map[subj]) map[subj] = [];
      map[subj].push(s);
    });
    return Object.entries(map)
      .map(([subject, items]) => {
        const sum = items.reduce((a, s) => a + s.marks, 0);
        const passed = items.filter(s => s.marks >= pass).length;
        return {
          subject,
          count: items.length,
          avg: sum / items.length,
          max: Math.max(...items.map(s => s.marks)),
          passRate: Math.round((passed / items.length) * 100)
        };
      })
      .sort((a, b) => b.avg - a.avg);
  }

  /* ---------------------------------------------------------
     RENDERING
     --------------------------------------------------------- */
  function getFilteredStudents(avg) {
    const keyword = searchEl.value.trim().toLowerCase();
    return students.filter(s => {
      const matchesText =
        !keyword ||
        s.name.toLowerCase().includes(keyword) ||
        (s.subject || "").toLowerCase().includes(keyword) ||
        (s.roll || "").toLowerCase().includes(keyword);
      if (!matchesText) return false;
      if (activeSubject !== "all" && (s.subject || "General") !== activeSubject) return false;
      if (activeFilter === "pass") return s.marks >= PASS;
      if (activeFilter === "fail") return s.marks < PASS;
      if (activeFilter === "distinction") return s.marks >= 75;
      if (activeFilter === "belowAvg") return s.marks < avg;
      return true;
    });
  }

  function render() {
    const st = computeStats(students, PASS);
    renderSubjectOptions();
    renderStats(st);
    renderStudentList(st);
    renderQuickInsights(st);
    renderCharts(st);
    renderCompareSection();
    renderSimulator();
    renderLab(st);
    updatePrintMeta(st);
    saveState();
  }

  function renderSubjectOptions() {
    const subjects = [...new Set(students.map(s => s.subject || "General"))].sort();
    const prev = activeSubject;
    subjectFilter.innerHTML = `<option value="all">All Subjects</option>` +
      subjects.map(sub => `<option value="${escapeHtml(sub)}">${escapeHtml(sub)}</option>`).join("");
    if (subjects.includes(prev) || prev === "all") {
      subjectFilter.value = prev;
    } else {
      activeSubject = "all";
      subjectFilter.value = "all";
    }
  }

  function renderStats(st) {
    document.getElementById("statTotal").textContent = st.total;
    document.getElementById("statPassedCount").textContent = `${st.passedCount} pass`;
    document.getElementById("statFailCount").textContent = `${st.failCount} need support`;

    document.getElementById("statAvg").textContent = st.total ? st.avg.toFixed(1) : "0";
    document.getElementById("statAvgGrade").textContent = st.total ? `Grade ${getGrade(st.avg)}` : "-";
    document.getElementById("statMedian").textContent = st.median;
    document.getElementById("statMode").textContent = st.mode;

    document.getElementById("statTop").textContent = st.topper ? st.topper.name : "-";
    document.getElementById("statTopScore").textContent = st.topper ? `${st.topper.marks}/100` : "-";
    document.getElementById("statLowest").textContent = st.lowest ? `Lowest: ${st.lowest.name} (${st.lowest.marks})` : "Lowest: -";

    document.getElementById("statPass").textContent = `${st.passRate}%`;
    document.getElementById("statDistinction").textContent = `${st.highCount} dist.`;
    document.getElementById("statPassBar").style.width = `${st.passRate}%`;

    document.getElementById("statRange").textContent = st.total ? st.range : "0";
    document.getElementById("statStdDev").textContent = st.total ? st.stdDev.toFixed(1) : "0";
    document.getElementById("statHighCount").textContent = st.highCount;
    const impDelta = st.mostImproved ? getTrendDelta(st.mostImproved) : 0;
    document.getElementById("statImproved").textContent = st.mostImproved
      ? `${st.mostImproved.name} (${impDelta >= 0 ? "+" : ""}${impDelta})`
      : "-";
    document.getElementById("statTrend").textContent = st.total
      ? `${st.classTrend >= 0 ? "▲ +" : "▼ "}${st.classTrend.toFixed(1)}`
      : "-";
    document.getElementById("statSum").textContent = st.sum;

    document.getElementById("passThresholdPill").textContent = `Pass ≥ ${PASS}`;
    document.getElementById("donutPassLabel").textContent = PASS;
    document.getElementById("deviationMeanPill").textContent = `Mean: ${st.avg.toFixed(1)}`;

    // Original some / every / map insight note
    const dot = document.getElementById("insightDot");
    dot.className = "insight-dot";
    let note;
    if (!st.total) {
      note = "Add students above to generate live statistics, trends, and charts.";
    } else {
      note = st.anyFail ? "At least one student needs support." : "Nobody is failing!";
      if (st.anyFail) dot.classList.add("warn");
      if (st.allHigh) {
        note = "Everyone scored 75 or above! Outstanding batch.";
        dot.classList.add("great");
      }
      note += " Students: " + st.names.join(", ");
    }
    document.getElementById("statNote").textContent = note;
  }

  function renderStudentList(st) {
    const visible = getFilteredStudents(st.avg);
    clearSearchBtn.hidden = !searchEl.value.length;
    document.getElementById("visibleCountPill").textContent = `Showing ${visible.length} of ${students.length}`;

    // Rank map based on marks
    const ranked = [...students].sort((a, b) => b.marks - a.marks);
    const rankMap = new Map();
    ranked.forEach((s, i) => rankMap.set(s.id, i + 1));

    list.innerHTML = "";
    if (!visible.length) {
      list.innerHTML = `<li class="empty">No students match the current search/filter.</li>`;
      return;
    }

    visible.forEach(s => {
      const li = document.createElement("li");
      if (s.id === editId) li.classList.add("editing");

      const passed = s.marks >= PASS;
      const rank = rankMap.get(s.id) || "-";
      const delta = getTrendDelta(s);
      const grade = getGrade(s.marks);
      const barCol = !passed ? "var(--danger)" : s.marks >= 90 ? "var(--indigo)" : s.marks >= 75 ? "var(--emerald)" : s.marks >= 60 ? "var(--primary)" : "var(--amber)";

      const rankEl = document.createElement("span");
      rankEl.className = "student-rank" + (rank <= 3 ? ` top-${rank}` : "");
      rankEl.textContent = `#${rank}`;

      const info = document.createElement("div");
      info.className = "student-info";
      info.title = "Click to view trend & profile";
      info.innerHTML = `
        <span class="name">${escapeHtml(s.name)}</span>
        <div class="student-meta">
          <span class="subject-tag">${escapeHtml(s.subject || "General")}</span>
          ${s.roll ? `<span>${escapeHtml(s.roll)}</span>` : ""}
          <span class="trend-tag ${delta > 0 ? "trend-up" : delta < 0 ? "trend-down" : "trend-flat"}">
            ${delta > 0 ? `▲ +${delta}` : delta < 0 ? `▼ ${delta}` : "• 0"}
          </span>
        </div>
      `;
      info.addEventListener("click", () => openStudentModal(s.id));

      const marksCell = document.createElement("div");
      marksCell.className = "marks-cell";
      marksCell.innerHTML = `
        <div class="marks-top">
          <span class="marks">${s.marks}</span>
          <span class="grade-pill">${grade}</span>
        </div>
        <div class="bar-mini"><span style="width:${s.marks}%;background:${barCol}"></span></div>
      `;

      const result = document.createElement("span");
      result.className = "result " + (passed ? "pass" : "fail");
      result.textContent = passed ? "Pass" : "Fail";

      const actions = document.createElement("div");
      actions.className = "row-actions";

      const minusBtn = document.createElement("button");
      minusBtn.type = "button";
      minusBtn.className = "nudge-btn";
      minusBtn.title = "Decrease marks by 5";
      minusBtn.textContent = "−5";
      minusBtn.addEventListener("click", () => nudgeMarks(s.id, -5));

      const plusBtn = document.createElement("button");
      plusBtn.type = "button";
      plusBtn.className = "nudge-btn";
      plusBtn.title = "Increase marks by 5";
      plusBtn.textContent = "+5";
      plusBtn.addEventListener("click", () => nudgeMarks(s.id, 5));

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "edit";
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", () => startEdit(s.id));

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "delete";
      delBtn.textContent = "X";
      delBtn.title = "Delete student";
      delBtn.addEventListener("click", () => deleteStudent(s.id));

      actions.append(minusBtn, plusBtn, editBtn, delBtn);
      li.append(rankEl, info, marksCell, result, actions);
      list.appendChild(li);
    });
  }

  function renderQuickInsights(st) {
    const ul = document.getElementById("quickInsightsList");
    if (!st.total) {
      ul.innerHTML = `<li><span class="i-badge">💡</span><span>Add students to unlock automated insights.</span></li>`;
      return;
    }
    const items = [];
    const nearPass = students.filter(s => s.marks < PASS && s.marks >= PASS - 10);
    if (nearPass.length) {
      items.push(["🎯", `<b>${nearPass.length}</b> student(s) within 10 marks of passing: ${nearPass.map(s => escapeHtml(s.name)).join(", ")}.`]);
    }
    if (st.allHigh) {
      items.push(["🏆", `Incredible! 100% of students scored distinction (≥75).`]);
    } else if (st.allPass) {
      items.push(["✅", `Zero failures! Every student cleared the ${PASS} pass mark.`]);
    } else {
      items.push(["⚠️", `<b>${st.failCount}</b> student(s) below pass mark (${PASS}) need support.`]);
    }
    if (st.mostImproved && getTrendDelta(st.mostImproved) > 0) {
      items.push(["📈", `<b>${escapeHtml(st.mostImproved.name)}</b> shows the strongest upward trend (+${getTrendDelta(st.mostImproved)} since Test 1).`]);
    }
    const spreadDesc = st.stdDev < 10 ? "tight & consistent" : st.stdDev < 20 ? "moderately spread" : "widely varied";
    items.push(["📊", `Score consistency is <b>${spreadDesc}</b> (σ = ${st.stdDev.toFixed(1)}, range = ${st.range}).`]);

    ul.innerHTML = items.map(([ic, html]) => `<li><span class="i-badge">${ic}</span><span>${html}</span></li>`).join("");
  }

  function renderCharts(st) {
    const barStudents = barSortMode === "desc"
      ? [...students].sort((a, b) => b.marks - a.marks)
      : barSortMode === "alpha"
        ? [...students].sort((a, b) => a.name.localeCompare(b.name))
        : students;

    // Overview charts
    MTCharts.renderBarChart(document.getElementById("chartOverviewBar"), students.slice(0, 12), {
      passMark: PASS, avg: st.avg, compact: true, onSelect: openStudentModal, getGrade
    });
    MTCharts.renderDonutChart(document.getElementById("chartOverviewDonut"), st.passedCount, st.failCount);
    MTCharts.renderTrendChart(document.getElementById("chartOverviewTrend"), students, LABELS, {
      mode: overviewTrendMode, passMark: PASS, maxLines: 5
    });

    // Analytics tab charts
    MTCharts.renderBarChart(document.getElementById("chartFullBar"), barStudents, {
      passMark: PASS, avg: st.avg, compact: false, onSelect: openStudentModal, getGrade
    });

    // Trend pills
    const pillWrap = document.getElementById("trendStudentToggles");
    if (analyticsTrendMode === "students" && students.length) {
      pillWrap.innerHTML = students.map((s, i) => {
        const off = hiddenTrendIds.has(s.id);
        const col = MTCharts.PALETTE[i % MTCharts.PALETTE.length];
        return `<button type="button" class="legend-pill ${off ? "off" : ""}" data-tid="${s.id}">
          <span class="legend-swatch" style="background:${col}"></span>${escapeHtml(s.name)}
        </button>`;
      }).join("");
      pillWrap.querySelectorAll("button").forEach(btn => {
        btn.addEventListener("click", () => {
          const id = Number(btn.dataset.tid);
          if (hiddenTrendIds.has(id)) hiddenTrendIds.delete(id);
          else hiddenTrendIds.add(id);
          renderCharts(computeStats(students, PASS));
        });
      });
    } else {
      pillWrap.innerHTML = "";
    }

    MTCharts.renderTrendChart(document.getElementById("chartFullTrend"), students, LABELS, {
      mode: analyticsTrendMode, passMark: PASS, hiddenIds: hiddenTrendIds, maxLines: 12
    });

    MTCharts.renderHistogram(document.getElementById("chartGrades"), computeGradeBuckets(students, PASS));
    MTCharts.renderDonutChart(document.getElementById("chartFullDonut"), st.passedCount, st.failCount);
    MTCharts.renderDeviationChart(document.getElementById("chartDeviation"), students, st.avg);
    MTCharts.renderBoxPlot(document.getElementById("chartBoxPlot"), students, st.quartiles, PASS);
    MTCharts.renderSubjectChart(document.getElementById("chartSubjects"), computeSubjectGroups(students, PASS));

    // Quartile summary boxes
    document.getElementById("quartileGrid").innerHTML = [
      ["Min", st.quartiles.min],
      ["Q1", st.quartiles.q1],
      ["Median", st.quartiles.median],
      ["Q3", st.quartiles.q3],
      ["Max", st.quartiles.max]
    ].map(([k, v]) => `<div class="q-box"><span>${k}</span><b>${st.total ? v : "-"}</b></div>`).join("");
  }

  /* ---------------------------------------------------------
     COMPARE SECTION
     --------------------------------------------------------- */
  function renderCompareSection() {
    compareIds = compareIds.filter(id => students.some(s => s.id === id));
    if (!compareIds.length && students.length) {
      compareIds = [...students].sort((a, b) => b.marks - a.marks).slice(0, 3).map(s => s.id);
    }

    const selector = document.getElementById("compareSelector");
    selector.innerHTML = students.map(s => {
      const sel = compareIds.includes(s.id);
      return `<button type="button" class="compare-pill ${sel ? "selected" : ""}" data-cid="${s.id}">
        ${escapeHtml(s.name)} (${s.marks})
      </button>`;
    }).join("");
    selector.querySelectorAll("button").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = Number(btn.dataset.cid);
        if (compareIds.includes(id)) {
          compareIds = compareIds.filter(x => x !== id);
        } else if (compareIds.length < 5) {
          compareIds.push(id);
        } else {
          showToast("You can compare up to 5 students at once.");
        }
        renderCompareSection();
      });
    });

    const selected = compareIds.map(id => students.find(s => s.id === id)).filter(Boolean);
    MTCharts.renderCompareChart(document.getElementById("chartCompare"), selected, LABELS);

    const wrap = document.getElementById("compareTableWrap");
    if (!selected.length) {
      wrap.innerHTML = `<div class="chart-empty">Select students to compare metrics.</div>`;
      return;
    }
    const ranked = [...students].sort((a, b) => b.marks - a.marks);
    wrap.innerHTML = `
      <table class="data-table">
        <thead>
          <tr><th>Student</th><th>Marks</th><th>Rank</th><th>Avg</th><th>Trend</th><th>Grade</th></tr>
        </thead>
        <tbody>
          ${selected.map(s => {
            const rank = ranked.findIndex(x => x.id === s.id) + 1;
            const histAvg = (s.history.reduce((a, b) => a + b, 0) / s.history.length).toFixed(1);
            const delta = getTrendDelta(s);
            return `<tr>
              <td><b>${escapeHtml(s.name)}</b></td>
              <td>${s.marks}</td>
              <td>#${rank}</td>
              <td>${histAvg}</td>
              <td class="${delta >= 0 ? "trend-up" : "trend-down"}">${delta >= 0 ? "+" : ""}${delta}</td>
              <td><span class="grade-pill">${getGrade(s.marks)}</span></td>
            </tr>`;
          }).join("")}
        </tbody>
      </table>
    `;
  }

  /* ---------------------------------------------------------
     WHAT-IF SIMULATOR
     --------------------------------------------------------- */
  function getSimulatedStudents() {
    const grace = Number(document.getElementById("simGrace").value);
    const curve = Number(document.getElementById("simCurve").value) / 100;
    return students.map(s => ({
      ...s,
      marks: clamp(Math.round((s.marks + grace) * curve), 0, 100)
    }));
  }

  function renderSimulator() {
    const simPass = Number(document.getElementById("simPass").value);
    const grace = Number(document.getElementById("simGrace").value);
    const curvePct = Number(document.getElementById("simCurve").value);

    document.getElementById("simPassVal").textContent = simPass;
    document.getElementById("simGraceVal").textContent = `+${grace}`;
    document.getElementById("simCurveVal").textContent = `${curvePct}%`;

    const real = computeStats(students, PASS);
    const simArr = getSimulatedStudents();
    const sim = computeStats(simArr, simPass);

    const deltaHtml = (val, suffix = "", dec = 1) => {
      if (Math.abs(val) < 0.05) return `<small>No change</small>`;
      return `<small class="${val < 0 ? "neg" : ""}">${val > 0 ? "+" : ""}${val.toFixed(dec)}${suffix} vs current</small>`;
    };

    document.getElementById("simCards").innerHTML = `
      <div class="sim-stat"><span>Sim. Average</span><b>${sim.avg.toFixed(1)}</b>${deltaHtml(sim.avg - real.avg)}</div>
      <div class="sim-stat"><span>Sim. Pass Rate</span><b>${sim.passRate}%</b>${deltaHtml(sim.passRate - real.passRate, "%", 0)}</div>
      <div class="sim-stat"><span>Distinction (≥75)</span><b>${sim.highCount}</b>${deltaHtml(sim.highCount - real.highCount, "", 0)}</div>
    `;

    MTCharts.renderSimChart(document.getElementById("chartSimCompare"), real, sim);

    const flippedToPass = students.filter((s, i) => s.marks < PASS && simArr[i].marks >= simPass);
    const flippedToFail = students.filter((s, i) => s.marks >= PASS && simArr[i].marks < simPass);
    let msg = "";
    if (flippedToPass.length) msg = `🟢 ${flippedToPass.length} student(s) flip Fail → Pass: ${flippedToPass.map(s => s.name).join(", ")}.`;
    else if (flippedToFail.length) msg = `🔴 ${flippedToFail.length} student(s) flip Pass → Fail: ${flippedToFail.map(s => s.name).join(", ")}.`;
    else msg = "No students change pass/fail status under these settings.";
    document.getElementById("simFlippedNote").textContent = msg;
  }

  /* ---------------------------------------------------------
     LIVE JS ARRAY METHODS LAB
     --------------------------------------------------------- */
  function renderLab(st) {
    document.getElementById("labCountPill").textContent = `${students.length} item${students.length === 1 ? "" : "s"}`;
    const names = students.map(s => s.name);
    const passedNames = students.filter(s => s.marks >= PASS).map(s => s.name);
    const sortedNames = [...students].sort((a, b) => b.marks - a.marks).map(s => `${s.name}(${s.marks})`);

    const cards = [
      {
        method: ".reduce() — Total & Average",
        desc: "Combines every student's mark into a single total, then divides by length.",
        code: `const sum = students.reduce((acc, s) => acc + s.marks, 0);\nconst avg = total ? (sum / total).toFixed(1) : 0;`,
        out: `sum = ${st.sum}  |  avg = ${st.total ? st.avg.toFixed(1) : 0}`
      },
      {
        method: ".reduce() — Find Topper",
        desc: "Keeps whichever student has higher marks at every iteration.",
        code: `students.reduce((best, s) =>\n  s.marks > best.marks ? s : best);`,
        out: st.topper ? `{ name: "${st.topper.name}", marks: ${st.topper.marks} }` : "null"
      },
      {
        method: ".map() — Extract Names",
        desc: "Transforms the array of objects into an array of just names.",
        code: `students.map(s => s.name);`,
        out: JSON.stringify(names)
      },
      {
        method: ".filter() — Passing Students",
        desc: `Keeps only students who scored ≥ ${PASS} without mutating the original array.`,
        code: `students.filter(s => s.marks >= ${PASS});`,
        out: `${passedNames.length} passed → ${JSON.stringify(passedNames)}`
      },
      {
        method: ".some() — Any Student Failing?",
        desc: `Returns true if at least one student scored below ${PASS}.`,
        code: `students.some(s => s.marks < ${PASS});`,
        out: String(st.anyFail)
      },
      {
        method: ".every() — Everyone ≥ 75?",
        desc: "Returns true only if EVERY student in the array meets the condition.",
        code: `students.length > 0 && students.every(s => s.marks >= 75);`,
        out: String(st.total > 0 && st.allHigh)
      },
      {
        method: ".sort() — Leaderboard Order",
        desc: "Compares pairs (a, b) with b.marks - a.marks to rank highest first.",
        code: `[...students].sort((a, b) => b.marks - a.marks);`,
        out: sortedNames.join(" > ") || "[]"
      },
      {
        method: ".reduce() — Variance & Std Dev (σ)",
        desc: "Computes squared deviations from the mean to measure class consistency.",
        code: `const v = students.reduce((a,s) => a + (s.marks - avg)**2, 0) / n;\nMath.sqrt(v).toFixed(1);`,
        out: `σ = ${st.total ? st.stdDev.toFixed(1) : "0"}`
      }
    ];

    document.getElementById("labGrid").innerHTML = cards.map(c => `
      <div class="lab-card">
        <div class="lab-head"><span class="lab-method">${escapeHtml(c.method)}</span></div>
        <p>${escapeHtml(c.desc)}</p>
        <pre class="lab-code"><code>${escapeHtml(c.code)}</code></pre>
        <div class="lab-output">→ ${escapeHtml(c.out)}</div>
      </div>
    `).join("");
  }

  function updatePrintMeta(st) {
    document.getElementById("printMeta").textContent =
      `Generated on ${new Date().toLocaleDateString()} • Students: ${st.total} • Average: ${st.avg.toFixed(1)} • Pass Mark: ${PASS} • Pass Rate: ${st.passRate}% • Report by Abhishek Singh`;
  }

  /* ---------------------------------------------------------
     CRUD OPERATIONS (Original Core Preserved)
     --------------------------------------------------------- */
  function addStudent(name, marks) {
    pushUndo(`Add ${name}`);
    const newStudent = normalizeStudent({
      id: Date.now(),
      name,
      marks,
      subject: subjectInput.value.trim() || "General",
      roll: rollInput.value.trim(),
      note: noteInput.value.trim()
    });
    students.push(newStudent);
    showToast(`Added ${name} (${marks})`, true);
  }

  function deleteStudent(id) {
    const target = students.find(s => s.id === id);
    if (!target) return;
    pushUndo(`Delete ${target.name}`);
    students = students.filter(s => s.id !== id);
    if (editId === id) resetForm();
    render();
    showToast(`Deleted ${target.name}`, true);
  }

  function nudgeMarks(id, delta) {
    const target = students.find(s => s.id === id);
    if (!target) return;
    const next = clamp(target.marks + delta, 0, 100);
    if (next === target.marks) return;
    pushUndo(`Adjust ${target.name}'s marks`);
    students = students.map(s => {
      if (s.id !== id) return s;
      const hist = [...(s.history || generateHistory(next))];
      hist[4] = next;
      return { ...s, marks: next, history: hist };
    });
    render();
  }

  function startEdit(id) {
    const s = students.find(item => item.id === id);
    if (!s) return;
    nameInput.value = s.name;
    marksInput.value = s.marks;
    subjectInput.value = s.subject || "";
    rollInput.value = s.roll || "";
    noteInput.value = s.note || "";
    editId = id;
    saveBtn.textContent = "Update";
    cancelBtn.hidden = false;
    switchTab("overview");
    nameInput.focus();
    nameInput.scrollIntoView({ behavior: "smooth", block: "center" });
    render();
  }

  function updateStudent(name, marks) {
    pushUndo(`Update ${name}`);
    students = students.map(s => {
      if (s.id !== editId) return s;
      const hist = [...(s.history || generateHistory(marks))];
      hist[4] = marks;
      return {
        ...s,
        name,
        marks,
        subject: subjectInput.value.trim() || s.subject || "General",
        roll: rollInput.value.trim(),
        note: noteInput.value.trim(),
        history: hist
      };
    });
    showToast(`Updated ${name} (${marks})`, true);
  }

  function validate(name, marks) {
    if (name.length < 3) return "Name must be at least 3 characters.";
    if (marks === "" || Number(marks) < 0 || Number(marks) > 100 || Number.isNaN(Number(marks))) {
      return "Marks must be 0 to 100.";
    }
    const duplicate = students.some(s =>
      s.name.toLowerCase() === name.toLowerCase() && s.id !== editId
    );
    if (duplicate) return "This student already exists.";
    return "";
  }

  function resetForm() {
    form.reset();
    editId = null;
    saveBtn.textContent = "Add";
    cancelBtn.hidden = true;
    errorEl.textContent = "";
  }

  /* ---------------------------------------------------------
     STUDENT PROFILE MODAL
     --------------------------------------------------------- */
  function openStudentModal(id) {
    const s = students.find(item => item.id === id);
    if (!s) return;
    modalStudentId = id;

    const st = computeStats(students, PASS);
    const sorted = [...students].sort((a, b) => b.marks - a.marks);
    const rank = sorted.findIndex(x => x.id === id) + 1;
    const below = students.filter(x => x.marks <= s.marks).length;
    const percentile = Math.round((below / students.length) * 100);
    const zScore = st.stdDev ? ((s.marks - st.avg) / st.stdDev).toFixed(2) : "0.00";
    const delta = getTrendDelta(s);

    document.getElementById("modalAvatar").textContent = s.name.charAt(0).toUpperCase();
    document.getElementById("modalStudentName").textContent = s.name;
    document.getElementById("modalStudentMeta").textContent =
      [s.roll || "No Roll No", s.subject || "General", s.note].filter(Boolean).join(" • ");

    document.getElementById("modalKpis").innerHTML = `
      <div class="modal-kpi"><span>Marks</span><b>${s.marks} (${getGrade(s.marks)})</b></div>
      <div class="modal-kpi"><span>Class Rank</span><b>#${rank} / ${students.length}</b></div>
      <div class="modal-kpi"><span>Percentile</span><b>${percentile}th</b></div>
      <div class="modal-kpi"><span>Z-Score</span><b>${zScore}</b></div>
    `;

    const trendPill = document.getElementById("modalTrendPill");
    trendPill.textContent = delta > 0 ? `Improving (+${delta})` : delta < 0 ? `Declining (${delta})` : "Steady (0)";

    MTCharts.renderTrendChart(document.getElementById("chartModalTrend"), [s], LABELS, {
      mode: "students", passMark: PASS, maxLines: 1
    });

    document.getElementById("modalHistoryEditor").innerHTML = LABELS.map((lbl, idx) => `
      <div>
        <label for="hist_${idx}">${lbl}</label>
        <input type="number" id="hist_${idx}" min="0" max="100" value="${s.history?.[idx] ?? s.marks}">
      </div>
    `).join("");

    document.getElementById("studentModal").hidden = false;
  }

  function closeModal() {
    document.getElementById("studentModal").hidden = true;
    modalStudentId = null;
  }

  /* ---------------------------------------------------------
     IMPORT / EXPORT
     --------------------------------------------------------- */
  function downloadFile(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function exportCsv() {
    const headers = ["Name", "Marks", "Subject", "Roll", "Grade", "Status", "Test1", "Test2", "Test3", "Midterm", "Final", "Note"];
    const rows = students.map(s => [
      s.name, s.marks, s.subject, s.roll, getGrade(s.marks),
      s.marks >= PASS ? "Pass" : "Fail",
      ...(s.history || generateHistory(s.marks)),
      s.note
    ].map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","));
    downloadFile([headers.join(","), ...rows].join("\n"), "marks-tracker-export.csv", "text/csv;charset=utf-8;");
    showToast("Exported CSV report!");
  }

  function exportJson() {
    downloadFile(JSON.stringify({ exportedBy: "Marks Tracker Pro", passMark: PASS, students }, null, 2), "marks-tracker-backup.json", "application/json");
    showToast("Exported JSON backup!");
  }

  function handleImportFile(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result || "").trim();
        let imported = [];
        if (file.name.toLowerCase().endsWith(".json") || text.startsWith("{") || text.startsWith("[")) {
          const parsed = JSON.parse(text);
          const arr = Array.isArray(parsed) ? parsed : parsed.students;
          if (!Array.isArray(arr)) throw new Error("Invalid JSON");
          imported = arr.map((s, i) => normalizeStudent(s, Date.now() + i));
        } else {
          const lines = text.split(/\r?\n/).filter(Boolean);
          const startIdx = /name/i.test(lines[0]) ? 1 : 0;
          for (let i = startIdx; i < lines.length; i++) {
            const cols = lines[i].split(",").map(c => c.replace(/^"|"$/g, "").trim());
            if (!cols[0] || Number.isNaN(Number(cols[1]))) continue;
            imported.push(normalizeStudent({
              id: Date.now() + i,
              name: cols[0],
              marks: Number(cols[1]),
              subject: cols[2] || "General",
              roll: cols[3] || ""
            }));
          }
        }
        if (!imported.length) return showToast("No valid student rows found.");
        pushUndo(`Import ${file.name}`);
        students = imported;
        render();
        showToast(`Imported ${imported.length} students!`, true);
      } catch {
        showToast("Could not parse file. Use valid CSV or JSON.");
      }
    };
    reader.readAsText(file);
  }

  /* ---------------------------------------------------------
     TABS & EVENT LISTENERS
     --------------------------------------------------------- */
  function switchTab(tabName) {
    activeTab = tabName;
    document.querySelectorAll(".tab").forEach(btn => btn.classList.toggle("active", btn.dataset.tab === tabName));
    document.querySelectorAll(".tab-panel").forEach(p => p.classList.toggle("active", p.id === `tab-${tabName}`));
    render();
  }

  function bindEvents() {
    // Form submit
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = nameInput.value.trim();
      const marks = marksInput.value;
      const message = validate(name, marks);
      if (message) { errorEl.textContent = message; return; }
      if (editId === null) addStudent(name, Number(marks));
      else updateStudent(name, Number(marks));
      resetForm();
      render();
    });

    cancelBtn.addEventListener("click", () => { resetForm(); render(); });

    // Optional details toggle
    const detailsToggle = document.getElementById("moreDetailsToggle");
    const extraFields = document.getElementById("extraFields");
    detailsToggle.addEventListener("click", () => {
      const opening = extraFields.hidden;
      extraFields.hidden = !opening;
      detailsToggle.setAttribute("aria-expanded", String(opening));
      detailsToggle.textContent = opening
        ? "− Hide optional details"
        : "+ Optional details (Subject, Roll No, Notes)";
    });

    // Search & Filters
    searchEl.addEventListener("input", () => renderStudentList(computeStats(students, PASS)));
    clearSearchBtn.addEventListener("click", () => { searchEl.value = ""; renderStudentList(computeStats(students, PASS)); searchEl.focus(); });
    subjectFilter.addEventListener("change", () => { activeSubject = subjectFilter.value; renderStudentList(computeStats(students, PASS)); });

    document.querySelectorAll(".chip").forEach(chip => {
      chip.addEventListener("click", () => {
        document.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
        chip.classList.add("active");
        activeFilter = chip.dataset.filter;
        renderStudentList(computeStats(students, PASS));
      });
    });

    // Sorting (exact original IDs preserved + extra)
    document.getElementById("sortName").addEventListener("click", () => {
      students.sort((a, b) => a.name.localeCompare(b.name));
      render();
    });
    document.getElementById("sortMarks").addEventListener("click", () => {
      students.sort((a, b) => b.marks - a.marks);
      render();
    });
    document.getElementById("sortMarksAsc").addEventListener("click", () => {
      students.sort((a, b) => a.marks - b.marks);
      render();
    });
    document.getElementById("sortTrend").addEventListener("click", () => {
      students.sort((a, b) => getTrendDelta(b) - getTrendDelta(a));
      render();
    });

    // Pass threshold slider & input
    const updatePass = (val) => {
      PASS = clamp(Number(val) || 0, 0, 100);
      passSlider.value = Math.min(90, PASS);
      passThreshold.value = PASS;
      render();
    };
    passSlider.addEventListener("input", () => updatePass(passSlider.value));
    passThreshold.addEventListener("change", () => updatePass(passThreshold.value));

    // Tabs
    document.querySelectorAll(".tab").forEach(btn => btn.addEventListener("click", () => switchTab(btn.dataset.tab)));
    document.querySelectorAll("[data-jump-tab]").forEach(btn => btn.addEventListener("click", () => switchTab(btn.dataset.jumpTab)));

    // Segmented chart toggles
    document.querySelectorAll("#overviewTrendMode button").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#overviewTrendMode button").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        overviewTrendMode = btn.dataset.mode;
        renderCharts(computeStats(students, PASS));
      });
    });
    document.querySelectorAll("#analyticsTrendMode button").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#analyticsTrendMode button").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        analyticsTrendMode = btn.dataset.mode;
        renderCharts(computeStats(students, PASS));
      });
    });
    document.querySelectorAll("#barSortMode button").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#barSortMode button").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        barSortMode = btn.dataset.sort;
        renderCharts(computeStats(students, PASS));
      });
    });

    // Compare actions
    document.getElementById("compareTopBtn").addEventListener("click", () => {
      compareIds = [...students].sort((a, b) => b.marks - a.marks).slice(0, 3).map(s => s.id);
      renderCompareSection();
    });
    document.getElementById("compareClearBtn").addEventListener("click", () => {
      compareIds = students.slice(0, 2).map(s => s.id);
      renderCompareSection();
    });

    // Simulator controls
    ["simPass", "simGrace", "simCurve"].forEach(id => {
      document.getElementById(id).addEventListener("input", renderSimulator);
    });
    document.getElementById("simResetBtn").addEventListener("click", () => {
      document.getElementById("simPass").value = PASS;
      document.getElementById("simGrace").value = 0;
      document.getElementById("simCurve").value = 100;
      renderSimulator();
    });
    document.getElementById("applyGraceBtn").addEventListener("click", () => {
      const simPass = Number(document.getElementById("simPass").value);
      const grace = Number(document.getElementById("simGrace").value);
      const curve = Number(document.getElementById("simCurve").value);
      if (simPass === PASS && grace === 0 && curve === 100) {
        return showToast("Move the sliders first to simulate a change.");
      }
      pushUndo("Apply simulated grace/curve");
      students = getSimulatedStudents().map(s => {
        const hist = [...s.history];
        hist[4] = s.marks;
        return { ...s, history: hist };
      });
      PASS = simPass;
      passSlider.value = Math.min(90, PASS);
      passThreshold.value = PASS;
      document.getElementById("simGrace").value = 0;
      document.getElementById("simCurve").value = 100;
      render();
      showToast("Applied simulation to real student data!", true);
    });

    // Undo & Theme
    undoBtn.addEventListener("click", performUndo);
    document.getElementById("themeToggle").addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem(THEME_KEY, next);
      render();
    });

    // Data dropdown menu
    const dataDropdown = document.querySelector(".dropdown");
    const dataMenuBtn = document.getElementById("dataMenuBtn");
    dataMenuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = dataDropdown.classList.toggle("open");
      dataMenuBtn.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("click", () => {
      dataDropdown.classList.remove("open");
      dataMenuBtn.setAttribute("aria-expanded", "false");
    });

    document.querySelectorAll("[data-preset]").forEach(btn => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.preset;
        if (!PRESETS[key]) return;
        pushUndo(`Load ${key} preset`);
        students = clone(PRESETS[key]);
        hiddenTrendIds.clear();
        compareIds = students.slice(0, 3).map(s => s.id);
        resetForm();
        render();
        showToast(`Loaded "${btn.textContent.trim()}"`, true);
      });
    });

    const importInput = document.getElementById("importFileInput");
    document.getElementById("importCsvBtn").addEventListener("click", () => importInput.click());
    importInput.addEventListener("change", () => {
      if (importInput.files?.[0]) handleImportFile(importInput.files[0]);
      importInput.value = "";
    });
    document.getElementById("exportCsvBtn").addEventListener("click", exportCsv);
    document.getElementById("exportJsonBtn").addEventListener("click", exportJson);
    document.getElementById("printReportBtn").addEventListener("click", () => window.print());
    document.getElementById("clearAllBtn").addEventListener("click", () => {
      if (!students.length) return;
      pushUndo("Clear all students");
      students = [];
      resetForm();
      render();
      showToast("Cleared all students.", true);
    });

    // Modal events
    document.getElementById("closeModalBtn").addEventListener("click", closeModal);
    document.getElementById("studentModal").addEventListener("click", (e) => {
      if (e.target.id === "studentModal") closeModal();
    });
    document.getElementById("modalEditBtn").addEventListener("click", () => {
      const id = modalStudentId;
      closeModal();
      if (id !== null) startEdit(id);
    });
    document.getElementById("modalSaveHistoryBtn").addEventListener("click", () => {
      if (modalStudentId === null) return;
      const scores = LABELS.map((_, idx) => clamp(Number(document.getElementById(`hist_${idx}`).value) || 0, 0, 100));
      pushUndo("Update assessment history");
      students = students.map(s => s.id === modalStudentId
        ? { ...s, history: scores, marks: scores[4] }
        : s
      );
      closeModal();
      render();
      showToast("Saved assessment history!", true);
    });

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        switchTab("overview");
        searchEl.focus();
      }
      if (e.key === "Escape") {
        if (!document.getElementById("studentModal").hidden) closeModal();
        else if (editId !== null) { resetForm(); render(); }
      }
    });
  }

  /* ---------------------------------------------------------
     INIT
     --------------------------------------------------------- */
  loadState();
  bindEvents();
  document.getElementById("simPass").value = PASS;
  render();
})();
