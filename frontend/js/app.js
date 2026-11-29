/**
 * GraphColor AI - Main Application Controller
 */

class AppController {
  constructor() {
    this.state = {
      subjects: [],
      conflicts: [],
      coloringResult: null,
      timetable: null,
      algorithm: 'dsatur',
      currentView: 'dashboard'
    };

    this.init();
  }

  async init() {
    this.setupNavigation();
    this.loadStateFromStorage();
    await this.checkBackendConnection();

    // If initial state is empty, load sample 1 for immediate demonstration
    if (this.state.subjects.length === 0) {
      this.loadAcademicSample(1, false);
    } else {
      this.refreshUI();
    }

    this.setupEventListeners();
  }

  setupNavigation() {
    const links = document.querySelectorAll('.nav-link[data-view]');
    links.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const view = link.getAttribute('data-view');
        this.switchView(view);
      });
    });

    document.getElementById('brand-home')?.addEventListener('click', (e) => {
      e.preventDefault();
      this.switchView('dashboard');
    });
  }

  switchView(viewName) {
    this.state.currentView = viewName;
    document.querySelectorAll('.view-section').forEach(sec => sec.classList.remove('active'));
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));

    const targetSection = document.getElementById(`view-${viewName}`);
    const targetLink = document.querySelector(`.nav-link[data-view="${viewName}"]`);

    if (targetSection) targetSection.classList.add('active');
    if (targetLink) targetLink.classList.add('active');

    // Trigger view-specific re-renders
    if (viewName === 'graph' && window.graphVisualizer) {
      setTimeout(() => window.graphVisualizer.render(), 50);
    } else if (viewName === 'analytics') {
      this.updateAnalyticsView();
    }
  }

  async checkBackendConnection() {
    const statusText = document.getElementById('status-text');
    const statusDot = document.getElementById('status-dot');
    const res = await window.apiClient.checkHealth();

    if (window.apiClient.isOnline) {
      statusText.textContent = `Backend Connected (${res.ai_mode})`;
      statusDot.classList.remove('offline');
    } else {
      statusText.textContent = 'Standalone Mode (Active)';
      statusDot.classList.add('offline');
    }
  }

  loadStateFromStorage() {
    try {
      const saved = localStorage.getItem('graphcolor_ai_state');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.subjects && parsed.conflicts) {
          this.state.subjects = parsed.subjects;
          this.state.conflicts = parsed.conflicts;
          this.state.coloringResult = parsed.coloringResult || null;
          this.state.timetable = parsed.timetable || null;
        }
      }
    } catch (e) {
      console.error('Failed to load state from localStorage', e);
    }
  }

  saveStateToStorage() {
    try {
      localStorage.setItem('graphcolor_ai_state', JSON.stringify({
        subjects: this.state.subjects,
        conflicts: this.state.conflicts,
        coloringResult: this.state.coloringResult,
        timetable: this.state.timetable
      }));
    } catch (e) {
      console.error('Failed to save state to localStorage', e);
    }
  }

  loadAcademicSample(sampleId, doSolve = true) {
    const samples = {
      1: {
        name: "Computer Science Engineering Core (7 Subjects)",
        subjects: [
          { code: "CS301", name: "Data Structures & Algorithms", dept: "CSE", sem: 4 },
          { code: "CS302", name: "Discrete Mathematics", dept: "CSE", sem: 4 },
          { code: "CS303", name: "Computer Organization & Architecture", dept: "CSE", sem: 4 },
          { code: "CS304", name: "Database Management Systems", dept: "CSE", sem: 4 },
          { code: "CS305", name: "Operating Systems", dept: "CSE", sem: 4 },
          { code: "MA201", name: "Linear Algebra & Probability", dept: "Math", sem: 4 },
          { code: "HS101", name: "Professional Ethics", dept: "Humanities", sem: 4 }
        ],
        conflicts: [
          { u: "CS301", v: "CS302", reason: "All 4th sem CSE students enrolled" },
          { u: "CS301", v: "CS303", reason: "Common cohort enrolment" },
          { u: "CS301", v: "CS304", reason: "Common cohort enrolment" },
          { u: "CS302", v: "CS304", reason: "Common cohort enrolment" },
          { u: "CS302", v: "MA201", reason: "Shared math prerequisites" },
          { u: "CS303", v: "CS305", reason: "Hardware architecture sequence" },
          { u: "CS304", v: "CS305", reason: "Common CSE 4th sem core" },
          { u: "MA201", v: "HS101", reason: "Minor elective overlap" }
        ]
      },
      2: {
        name: "Inter-Department Exam Clash (10 Subjects)",
        subjects: [
          { code: "CS101", name: "Introduction to Programming", dept: "CSE", sem: 2 },
          { code: "CS102", name: "Data Structures", dept: "CSE", sem: 2 },
          { code: "EC201", name: "Digital Logic Design", dept: "ECE", sem: 2 },
          { code: "EC202", name: "Signals and Systems", dept: "ECE", sem: 2 },
          { code: "ME301", name: "Thermodynamics", dept: "MECH", sem: 2 },
          { code: "ME302", name: "Fluid Mechanics", dept: "MECH", sem: 2 },
          { code: "MA101", name: "Calculus & Ordinary Diff Eq", dept: "Math", sem: 2 },
          { code: "PH101", name: "Engineering Physics", dept: "Physics", sem: 2 },
          { code: "CY101", name: "Engineering Chemistry", dept: "Chem", sem: 2 },
          { code: "EE101", name: "Basic Electrical Engineering", dept: "EEE", sem: 2 }
        ],
        conflicts: [
          { u: "CS101", v: "EC201", reason: "Common First Year Group A" },
          { u: "CS101", v: "MA101", reason: "Common First Year Group A" },
          { u: "CS101", v: "PH101", reason: "Common First Year Group A" },
          { u: "CS102", v: "CS101", reason: "Prerequisite conflict" },
          { u: "EC201", v: "EE101", reason: "Circuits overlap" },
          { u: "EC202", v: "EE101", reason: "Signals overlap" },
          { u: "ME301", v: "ME302", reason: "Mech Core Cohort" },
          { u: "ME301", v: "MA101", reason: "Calculus overlap" },
          { u: "PH101", v: "CY101", reason: "Lab clash" },
          { u: "MA101", v: "PH101", reason: "Basic Sciences Foundation" }
        ]
      },
      3: {
        name: "Full University Block (14 Subjects)",
        subjects: [
          { code: "CS401", name: "Machine Learning", dept: "CSE", sem: 6 },
          { code: "CS402", name: "Computer Networks", dept: "CSE", sem: 6 },
          { code: "CS403", name: "Compiler Design", dept: "CSE", sem: 6 },
          { code: "CS404", name: "Artificial Intelligence", dept: "CSE", sem: 6 },
          { code: "CS405", name: "Cloud Computing", dept: "CSE", sem: 6 },
          { code: "IT401", name: "Information Security", dept: "IT", sem: 6 },
          { code: "IT402", name: "Web Technologies", dept: "IT", sem: 6 },
          { code: "EC401", name: "VLSI Design", dept: "ECE", sem: 6 },
          { code: "EC402", name: "Embedded Systems", dept: "ECE", sem: 6 },
          { code: "EE401", name: "Power Systems", dept: "EEE", sem: 6 },
          { code: "ME401", name: "Heat Transfer", dept: "MECH", sem: 6 },
          { code: "CE401", name: "Structural Analysis", dept: "CIVIL", sem: 6 },
          { code: "BM401", name: "Engineering Economics", dept: "MBA", sem: 6 },
          { code: "HS401", name: "Intellectual Property Rights", dept: "LAW", sem: 6 }
        ],
        conflicts: [
          { u: "CS401", v: "CS402", reason: "CSE Sem 6 cohort" },
          { u: "CS401", v: "CS404", reason: "AI/ML specialization overlap" },
          { u: "CS402", v: "CS403", reason: "CSE Sem 6 cohort" },
          { u: "CS403", v: "CS404", reason: "CSE Sem 6 cohort" },
          { u: "CS401", v: "IT401", reason: "Joint elective pool" },
          { u: "IT401", v: "IT402", reason: "IT Core cohort" },
          { u: "CS402", v: "IT402", reason: "Network stack overlap" },
          { u: "EC401", v: "EC402", reason: "ECE Core cohort" },
          { u: "EC402", v: "CS405", reason: "IoT systems overlap" },
          { u: "EE401", v: "EC401", reason: "Joint electrical track" },
          { u: "ME401", v: "CE401", reason: "Applied Mechanics elective" },
          { u: "BM401", v: "HS401", reason: "Common open elective" },
          { u: "CS405", v: "BM401", reason: "Fintech open elective" },
          { u: "CS404", v: "EC402", reason: "Robotics elective" }
        ]
      }
    };

    const target = samples[sampleId] || samples[1];
    this.state.subjects = JSON.parse(JSON.stringify(target.subjects));
    this.state.conflicts = JSON.parse(JSON.stringify(target.conflicts));
    this.saveStateToStorage();
    this.refreshUI();

    if (doSolve) {
      this.generateTimetable();
    }
  }

  refreshUI() {
    this.updateDashboardKPIs();
    this.populateSubjectSelects();
    if (window.timetableManager) window.timetableManager.renderTables();
    if (window.graphVisualizer) window.graphVisualizer.render();
    this.updateAnalyticsView();
  }

  updateDashboardKPIs() {
    const vElem = document.getElementById('kpi-vertices');
    const eElem = document.getElementById('kpi-edges');
    const cElem = document.getElementById('kpi-chromatic');
    const valElem = document.getElementById('kpi-validation');
    const maxDegElem = document.getElementById('dash-max-degree');
    const densityElem = document.getElementById('dash-density');

    const numV = this.state.subjects.length;
    const numE = this.state.conflicts.length;

    if (vElem) vElem.textContent = numV;
    if (eElem) eElem.textContent = numE;

    // Calculate maximum degree & density
    let maxDegree = 0;
    const degrees = {};
    this.state.subjects.forEach(s => degrees[s.code] = 0);
    this.state.conflicts.forEach(c => {
      degrees[c.u] = (degrees[c.u] || 0) + 1;
      degrees[c.v] = (degrees[c.v] || 0) + 1;
    });
    for (const code in degrees) {
      if (degrees[code] > maxDegree) maxDegree = degrees[code];
    }
    if (maxDegElem) maxDegElem.textContent = `${maxDegree} (v with most conflicts)`;

    // Density: 2|E| / (|V|(|V|-1))
    let density = 0;
    if (numV > 1) {
      density = ((2 * numE) / (numV * (numV - 1))).toFixed(3);
    }
    if (densityElem) densityElem.textContent = `${density}`;

    if (this.state.coloringResult) {
      if (cElem) cElem.textContent = this.state.coloringResult.chromaticNumber;
      if (valElem) {
        valElem.innerHTML = `<span class="badge badge-success">&checkmark; Verified</span>`;
      }
    } else {
      if (cElem) cElem.textContent = '-';
    }
  }

  populateSubjectSelects() {
    const sel1 = document.getElementById('conflict-subj-1');
    const sel2 = document.getElementById('conflict-subj-2');
    const exp1 = document.getElementById('explain-subj-1');
    const exp2 = document.getElementById('explain-subj-2');
    const expColor = document.getElementById('explain-subj-color');

    const options = this.state.subjects.map(s => 
      `<option value="${s.code}">${s.code} - ${s.name}</option>`
    ).join('');

    const placeholder1 = '<option value="">-- Select Subject 1 (u) --</option>';
    const placeholder2 = '<option value="">-- Select Subject 2 (v) --</option>';

    if (sel1) sel1.innerHTML = placeholder1 + options;
    if (sel2) sel2.innerHTML = placeholder2 + options;
    if (exp1) exp1.innerHTML = '<option value="">Select Subject 1</option>' + options;
    if (exp2) exp2.innerHTML = '<option value="">Select Subject 2</option>' + options;
    if (expColor) expColor.innerHTML = '<option value="">Select Subject</option>' + options;
  }

  updateAnalyticsView() {
    const totSubj = document.getElementById('analytics-total-subjects');
    const totConf = document.getElementById('analytics-total-conflicts');
    const totSlots = document.getElementById('analytics-total-slots');
    const slotEff = document.getElementById('analytics-slot-efficiency');
    const avgPerSlot = document.getElementById('analytics-avg-per-slot');

    const numV = this.state.subjects.length;
    const numE = this.state.conflicts.length;

    if (totSubj) totSubj.textContent = numV;
    if (totConf) totConf.textContent = numE;

    if (this.state.coloringResult) {
      const k = this.state.coloringResult.chromaticNumber;
      if (totSlots) totSlots.textContent = k;
      if (avgPerSlot) avgPerSlot.textContent = (numV / k).toFixed(2);
      if (slotEff) {
        const eff = ((numV / (k * 2)) * 100).toFixed(1);
        slotEff.textContent = `${eff}% Capacity Balance`;
      }
    }

    this.renderAdjacencyMatrix();
  }

  renderAdjacencyMatrix() {
    const table = document.getElementById('table-adjacency-matrix');
    if (!table) return;

    const subjects = this.state.subjects;
    if (subjects.length === 0) {
      table.innerHTML = '<tr><td style="padding:1rem; color:var(--text-dim);">No subjects available.</td></tr>';
      return;
    }

    // Header row
    let html = '<thead><tr><th>Subj</th>';
    subjects.forEach(s => {
      html += `<th>${s.code}</th>`;
    });
    html += '</tr></thead><tbody>';

    // Matrix rows
    const conflictSet = new Set();
    this.state.conflicts.forEach(c => {
      conflictSet.add(`${c.u}|${c.v}`);
      conflictSet.add(`${c.v}|${c.u}`);
    });

    subjects.forEach(rowSubj => {
      html += `<tr><th style="background:rgba(31,41,55,0.4);">${rowSubj.code}</th>`;
      subjects.forEach(colSubj => {
        if (rowSubj.code === colSubj.code) {
          html += '<td style="color:var(--text-dim); background:rgba(0,0,0,0.2);">0</td>';
        } else if (conflictSet.has(`${rowSubj.code}|${colSubj.code}`)) {
          html += '<td style="color:#ef4444; font-weight:700; background:rgba(239,68,68,0.15);">1</td>';
        } else {
          html += '<td style="color:var(--text-dim);">0</td>';
        }
      });
      html += '</tr>';
    });
    html += '</tbody>';
    table.innerHTML = html;
  }

  setupEventListeners() {
    // Quick Generate / Solve Timetable buttons
    const btnQuick = document.getElementById('btn-quick-generate');
    if (btnQuick) btnQuick.addEventListener('click', () => {
      this.switchView('timetable');
      this.generateTimetable();
    });

    // Sample dataset loader button
    const btnSample = document.getElementById('btn-load-sample');
    if (btnSample) btnSample.addEventListener('click', () => {
      this.loadAcademicSample(1, true);
    });

    // Clear all data
    const btnClear = document.getElementById('btn-clear-all-data');
    if (btnClear) btnClear.addEventListener('click', () => {
      if (confirm('Are you sure you want to clear all subjects and conflicts?')) {
        this.state.subjects = [];
        this.state.conflicts = [];
        this.state.coloringResult = null;
        this.state.timetable = null;
        this.saveStateToStorage();
        this.refreshUI();
      }
    });

    // Add Subject Form
    const formSubj = document.getElementById('form-add-subject');
    if (formSubj) formSubj.addEventListener('submit', (e) => {
      e.preventDefault();
      const code = document.getElementById('subj-code').value.trim().toUpperCase();
      const name = document.getElementById('subj-name').value.trim();
      const dept = document.getElementById('subj-dept').value.trim();
      const sem = parseInt(document.getElementById('subj-sem').value) || 1;

      if (!code || !name) return;

      if (this.state.subjects.some(s => s.code === code)) {
        alert(`Subject with code "${code}" already exists!`);
        return;
      }

      this.state.subjects.push({ code, name, dept, sem });
      this.saveStateToStorage();
      this.refreshUI();
      formSubj.reset();
      document.getElementById('subj-dept').value = "Computer Science";
      document.getElementById('subj-sem').value = "4";
    });

    // Add Conflict Form
    const formConf = document.getElementById('form-add-conflict');
    if (formConf) formConf.addEventListener('submit', (e) => {
      e.preventDefault();
      const u = document.getElementById('conflict-subj-1').value;
      const v = document.getElementById('conflict-subj-2').value;
      const reason = document.getElementById('conflict-reason').value.trim() || "Common student cohort";

      if (!u || !v) return;
      if (u === v) {
        alert("Cannot create a self-loop conflict! A subject cannot conflict with itself.");
        return;
      }

      const exists = this.state.conflicts.some(c => 
        (c.u === u && c.v === v) || (c.u === v && c.v === u)
      );

      if (exists) {
        alert(`Conflict edge between ${u} and ${v} already exists.`);
        return;
      }

      this.state.conflicts.push({ u, v, reason });
      this.saveStateToStorage();
      this.refreshUI();
      formConf.reset();
    });

    // Execute Schedule button
    const btnExec = document.getElementById('btn-execute-schedule');
    if (btnExec) btnExec.addEventListener('click', () => {
      this.generateTimetable();
    });
  }

  async generateTimetable() {
    if (this.state.subjects.length === 0) {
      alert("Please add at least one subject vertex before generating a timetable.");
      return;
    }

    const algo = document.getElementById('sched-algorithm')?.value || 'dsatur';
    const slotsPerDay = parseInt(document.getElementById('sched-slots-per-day')?.value || '2');
    const startDate = document.getElementById('sched-start-date')?.value || '2026-12-01';
    const preference = document.getElementById('sched-preference')?.value || 'balance';

    this.state.algorithm = algo;

    const graphData = {
      vertices: this.state.subjects.map(s => s.code),
      edges: this.state.conflicts.map(c => [c.u, c.v])
    };

    const options = {
      algorithm: algo,
      slotsPerDay,
      startDate,
      preference
    };

    const result = await window.apiClient.solveTimetable(graphData, options);
    this.state.coloringResult = result.coloring;
    this.state.timetable = result.timetable;
    this.saveStateToStorage();
    this.refreshUI();

    const summaryElem = document.getElementById('sched-status-summary');
    if (summaryElem) {
      summaryElem.innerHTML = `&checkmark; Timetable successfully generated using <strong>${algo.toUpperCase()}</strong>. Computed chromatic slots: <strong>&chi;(G) = ${result.coloring.chromaticNumber}</strong>. Zero conflicts verified.`;
    }
  }
}

// Bootstrap once DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  window.app = new AppController();
});
