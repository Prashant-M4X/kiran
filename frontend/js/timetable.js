/**
 * GraphColor AI - Timetable & Subject/Conflict Table UI Manager
 */

class TimetableManager {
  constructor() {
    this.slotColors = [
      '#3b82f6', '#10b981', '#f59e0b', '#ec4899', 
      '#8b5cf6', '#06b6d4', '#f97316', '#14b8a6', 
      '#6366f1', '#84cc16', '#d946ef', '#0ea5e9'
    ];
  }

  getColorForSlot(slotNumber) {
    if (!slotNumber || slotNumber < 1) return '#6b7280';
    return this.slotColors[(slotNumber - 1) % this.slotColors.length];
  }

  renderTables() {
    this.renderSubjectsTable();
    this.renderConflictsTable();
    this.renderTimetableGrid();
  }

  renderSubjectsTable() {
    const tbody = document.getElementById('tbody-subjects');
    const countElem = document.getElementById('count-subjects');
    if (!tbody) return;

    const subjects = window.app.state.subjects;
    if (countElem) countElem.textContent = subjects.length;

    if (subjects.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:var(--text-dim); padding:1rem;">No subjects registered yet.</td></tr>';
      return;
    }

    // Degree calculation for each vertex
    const degrees = {};
    subjects.forEach(s => degrees[s.code] = 0);
    window.app.state.conflicts.forEach(c => {
      degrees[c.u] = (degrees[c.u] || 0) + 1;
      degrees[c.v] = (degrees[c.v] || 0) + 1;
    });

    const coloringMap = window.app.state.coloringResult?.colorMap || {};

    let html = '';
    subjects.forEach(s => {
      const deg = degrees[s.code] || 0;
      const assignedSlot = coloringMap[s.code];
      const slotColor = this.getColorForSlot(assignedSlot);

      html += `
        <tr>
          <td><strong style="font-family:var(--font-mono); color:#a5b4fc;">${s.code}</strong></td>
          <td>
            <div>${s.name}</div>
            <div style="font-size:0.75rem; color:var(--text-dim);">${s.dept || 'CSE'} &bull; Sem ${s.sem || 4}</div>
          </td>
          <td><span class="badge badge-info">deg = ${deg}</span></td>
          <td>
            ${assignedSlot ? `
              <span class="badge-slot" style="background-color:${slotColor}; font-size:0.75rem;">
                Slot ${assignedSlot}
              </span>
            ` : '<span style="color:var(--text-dim); font-size:0.75rem;">Uncolored</span>'}
          </td>
          <td>
            <button class="btn btn-danger btn-sm" onclick="window.timetableManager.deleteSubject('${s.code}')" title="Delete Subject">
              Delete
            </button>
          </td>
        </tr>
      `;
    });

    tbody.innerHTML = html;
  }

  renderConflictsTable() {
    const tbody = document.getElementById('tbody-conflicts');
    const countElem = document.getElementById('count-conflicts');
    if (!tbody) return;

    const conflicts = window.app.state.conflicts;
    if (countElem) countElem.textContent = conflicts.length;

    if (conflicts.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" style="text-align:center; color:var(--text-dim); padding:1rem;">No conflict edges defined yet.</td></tr>';
      return;
    }

    let html = '';
    conflicts.forEach(c => {
      html += `
        <tr>
          <td><strong style="font-family:var(--font-mono); color:#93c5fd;">${c.u}</strong></td>
          <td><strong style="font-family:var(--font-mono); color:#93c5fd;">${c.v}</strong></td>
          <td>
            <span style="font-size:0.8rem; color:var(--text-muted);">${c.reason || 'Common students clash'}</span>
          </td>
          <td>
            <button class="btn btn-danger btn-sm" onclick="window.timetableManager.deleteConflict('${c.u}', '${c.v}')" title="Delete Edge">
              Remove
            </button>
          </td>
        </tr>
      `;
    });

    tbody.innerHTML = html;
  }

  renderTimetableGrid() {
    const tbody = document.getElementById('tbody-schedule-grid');
    if (!tbody) return;

    const timetable = window.app.state.timetable;
    if (!timetable || !timetable.slots || timetable.slots.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align:center; color:var(--text-dim); padding:2rem;">
            No timetable generated yet. Click <strong>"Run Coloring & Build Schedule"</strong> above.
          </td>
        </tr>
      `;
      return;
    }

    let html = '';
    timetable.slots.forEach(slot => {
      const colorHex = this.getColorForSlot(slot.colorNumber);
      const subjectBadges = slot.subjects.map(s => {
        const full = window.app.state.subjects.find(sub => sub.code === s);
        const nameStr = full ? ` - ${full.name}` : '';
        return `
          <div style="background:rgba(255,255,255,0.06); padding:0.35rem 0.65rem; border-radius:var(--radius-sm); border:1px solid rgba(255,255,255,0.1); margin-bottom:0.25rem;">
            <strong style="color:#ffffff; font-family:var(--font-mono);">${s}</strong>
            <span style="color:var(--text-muted); font-size:0.8rem;">${nameStr}</span>
          </div>
        `;
      }).join('');

      html += `
        <tr>
          <td>
            <span class="badge badge-info" style="font-family:var(--font-mono);">
              SLOT-${slot.slotId}
            </span>
          </td>
          <td><strong>${slot.date}</strong></td>
          <td>
            <div style="font-weight:600;">${slot.session}</div>
            <div style="font-size:0.75rem; color:var(--text-muted);">${slot.timeWindow}</div>
          </td>
          <td>
            <span class="badge-slot" style="background-color:${colorHex};">
              Color ${slot.colorNumber}
            </span>
          </td>
          <td>${subjectBadges}</td>
          <td>
            <span class="badge badge-success">&checkmark; Mutually Disjoint</span>
          </td>
        </tr>
      `;
    });

    tbody.innerHTML = html;

    // Update print/export titles
    const titleElem = document.getElementById('timetable-title');
    if (titleElem) {
      titleElem.textContent = `Official Examination Schedule (${window.app.state.algorithm.toUpperCase()} Optimization)`;
    }
  }

  deleteSubject(code) {
    if (confirm(`Remove subject ${code} and all its connected conflict edges?`)) {
      window.app.state.subjects = window.app.state.subjects.filter(s => s.code !== code);
      window.app.state.conflicts = window.app.state.conflicts.filter(c => c.u !== code && c.v !== code);
      window.app.state.coloringResult = null;
      window.app.state.timetable = null;
      window.app.saveStateToStorage();
      window.app.refreshUI();
    }
  }

  deleteConflict(u, v) {
    window.app.state.conflicts = window.app.state.conflicts.filter(c => 
      !((c.u === u && c.v === v) || (c.u === v && c.v === u))
    );
    window.app.state.coloringResult = null;
    window.app.state.timetable = null;
    window.app.saveStateToStorage();
    window.app.refreshUI();
  }
}

window.timetableManager = new TimetableManager();
