# Marks Tracker Pro

An interactive **Student Marks Tracker, Analytics & Trend Dashboard** built with zero-dependency Vanilla HTML, CSS, and JavaScript.

Preserves the core array-method learning engine (`reduce`, `some`, `every`, `map`, `filter`, `sort`, `find`) while expanding it with interactive SVG charts, multi-assessment trend analysis, a student comparison tool, a what-if grace-marks simulator, and a live JS Array Methods Lab.

## Features

- **Core Student Management** — Add, edit, update, delete, search, filter, and sort students with live validation (min 3-character name, marks `0–100`, duplicate detection via `some()`).
- **Interactive SVG Charts (Offline-Ready, Zero Dependencies)**
  - Marks Bar Chart with live Class Average & Pass Threshold lines
  - Multi-Assessment Trend Line Chart (`Test 1 → Final`) with Class Band (Avg/Min/Max) and toggleable student lines
  - Pass vs Fail Donut Chart
  - Grade Distribution Histogram (`A+` to `F`)
  - Deviation from Class Average (diverging bar chart)
  - Score Spread Box & Strip Plot (`Min`, `Q1`, `Median`, `Q3`, `Max`)
  - Subject / Batch Average Chart
- **Extended Statistics** — Total students, sum, average, median, mode, topper, lowest, range, standard deviation (σ), pass rate, distinction count, most improved student, and class trend delta.
- **Student Profile Modal** — Click any student name or chart bar to inspect rank, percentile, Z-score, personal trend line, and edit individual assessment scores.
- **Compare Students** — Side-by-side comparison chart and metrics table for up to 5 students.
- **What-If Simulator** — Preview the impact of grace marks, scaling curves, and pass-threshold changes before applying them.
- **Live JS Methods Lab** — Real-time code snippets and outputs for `reduce()`, `map()`, `filter()`, `some()`, `every()`, and `sort()`.
- **Quality of Life** — Dark/Light theme toggle, Undo stack with toast notifications, `localStorage` persistence, sample dataset presets, CSV/JSON import & export, printable PDF report, and keyboard shortcuts (`Ctrl+K`, `Escape`).

## Tech Stack

- **HTML5** (semantic markup, accessible controls)
- **CSS3** (custom properties, Light/Dark themes, responsive layout, `@media print`)
- **Vanilla JavaScript** (zero external JS dependencies, custom SVG chart engine)

## Getting Started

1. Clone or download this repository.
2. Open `index.html` directly in any modern browser — no build step or server required.

## Author

Made with ♥ by **Abhishek Singh**  
TY B.Sc Computer Science • GitHub: [@abhiccb-oss](https://github.com/abhiccb-oss)
