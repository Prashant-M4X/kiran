/**
 * GraphColor AI - Client-Side Natural Language Conflict Parser & Confirmation Modal
 */

class NlParser {
  constructor() {
    this.pendingConflicts = [];
    this.pendingNewSubjects = [];
    this.init();
  }

  init() {
    // Quick parse button in Dashboard & Subjects view
    const btnQuick = document.getElementById('btn-parse-nl-quick');
    const inputQuick = document.getElementById('nl-input-quick');
    if (btnQuick && inputQuick) {
      btnQuick.addEventListener('click', () => {
        const text = inputQuick.value.trim();
        if (text) this.processInput(text);
      });
      inputQuick.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const text = inputQuick.value.trim();
          if (text) this.processInput(text);
        }
      });
    }

    // Modal buttons
    document.getElementById('btn-close-nl-modal')?.addEventListener('click', () => this.closeModal());
    document.getElementById('btn-cancel-nl')?.addEventListener('click', () => this.closeModal());
    document.getElementById('btn-confirm-nl-save')?.addEventListener('click', () => this.confirmAndSave());

    // Header / sidebar quick triggers
    document.getElementById('btn-nl-modal-open')?.addEventListener('click', () => {
      const statement = prompt("Enter conflict sentence (e.g., 'Mathematics conflicts with Physics and Data Structures'):");
      if (statement) this.processInput(statement);
    });

    document.getElementById('btn-open-nl-subjects')?.addEventListener('click', () => {
      const statement = prompt("Enter conflict sentence (e.g., 'CS301 conflicts with CS302 and MA201'):");
      if (statement) this.processInput(statement);
    });
  }

  static parse(text, existingSubjects = []) {
    const cleaned = text.trim();
    const existingSet = new Set((existingSubjects || []).map(s => s.toUpperCase()));
    const conflicts = [];
    const newSubjects = [];

    // Check connector pattern
    const match = cleaned.match(/(.+?)\s+(?:conflicts?|clashes?|has\s+conflict)\s+with\s+(.+)/i);
    if (match) {
      const leftRaw = match[1].replace(/^(add\s+conflict\s+for|subject|course)\s+/i, '').trim();
      const rightPart = match[2].trim();
      const rightList = rightPart.split(/,|\s+and\s+|\s+&\s+/);

      const normLeft = this.normalizeCode(leftRaw);
      if (!existingSet.has(normLeft.toUpperCase()) && !newSubjects.includes(normLeft)) {
        newSubjects.push(normLeft);
      }

      rightList.forEach(item => {
        const cleanItem = item.trim().replace(/[.,;]$/, '');
        if (cleanItem) {
          const normRight = this.normalizeCode(cleanItem);
          if (normLeft !== normRight) {
            conflicts.push({
              u: normLeft,
              v: normRight,
              reason: `Parsed: "${leftRaw}" conflicts with "${cleanItem}"`
            });
            if (!existingSet.has(normRight.toUpperCase()) && !newSubjects.includes(normRight)) {
              newSubjects.push(normRight);
            }
          }
        }
      });

      return {
        success: conflicts.length > 0,
        original_text: cleaned,
        conflicts: conflicts,
        new_subjects_to_register: newSubjects
      };
    }

    // Fallback: capitalized course codes
    const codes = cleaned.match(/\b[A-Za-z]{2,4}\s?\d{3,4}\b/g) || [];
    if (codes.length >= 2) {
      const base = this.normalizeCode(codes[0]);
      for (let i = 1; i < codes.length; i++) {
        const other = this.normalizeCode(codes[i]);
        if (base !== other) {
          conflicts.push({
            u: base,
            v: other,
            reason: `Parsed from sentence: ${base} and ${other}`
          });
        }
      }
      return {
        success: conflicts.length > 0,
        original_text: cleaned,
        conflicts: conflicts,
        new_subjects_to_register: newSubjects
      };
    }

    return {
      success: false,
      error: "Unable to parse conflict. Try: 'Mathematics conflicts with Physics and Data Structures'."
    };
  }

  static normalizeCode(raw) {
    const s = raw.trim().replace(/[.,;]$/, '');
    const m = s.match(/^([A-Za-z]{2,4})\s*(\d{3,4})$/);
    if (m) return `${m[1].toUpperCase()}${m[2]}`;
    return s.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
  }

  async processInput(text) {
    const existing = window.app.state.subjects.map(s => s.code);
    const parsed = await window.apiClient.parseNaturalLanguage(text, existing);

    if (!parsed.success || !parsed.conflicts || parsed.conflicts.length === 0) {
      alert(parsed.error || "Could not parse any conflicts from your sentence. Please try phrases like 'CS101 conflicts with CS102 and MA101'.");
      return;
    }

    this.pendingConflicts = parsed.conflicts;
    this.pendingNewSubjects = parsed.new_subjects_to_register || [];

    // Render modal for user confirmation (Requirement 4)
    const modal = document.getElementById('modal-nl-confirmation');
    const origSentence = document.getElementById('nl-original-sentence');
    const tbody = document.getElementById('nl-preview-tbody');

    if (origSentence) origSentence.textContent = `"${text}"`;
    if (tbody) {
      tbody.innerHTML = this.pendingConflicts.map(c => `
        <tr>
          <td><strong style="color:#93c5fd; font-family:var(--font-mono);">${c.u}</strong></td>
          <td><strong style="color:#93c5fd; font-family:var(--font-mono);">${c.v}</strong></td>
          <td><span class="badge badge-warning">Pending User Confirmation</span></td>
        </tr>
      `).join('');
    }

    if (modal) modal.classList.add('active');
  }

  closeModal() {
    const modal = document.getElementById('modal-nl-confirmation');
    if (modal) modal.classList.remove('active');
    this.pendingConflicts = [];
    this.pendingNewSubjects = [];
  }

  confirmAndSave() {
    // 1. Add any brand new subjects
    this.pendingNewSubjects.forEach(code => {
      if (!window.app.state.subjects.some(s => s.code.toUpperCase() === code.toUpperCase())) {
        window.app.state.subjects.push({
          code: code,
          name: `${code} Course`,
          dept: "Computer Science",
          sem: 4
        });
      }
    });

    // 2. Add conflict edges (preventing duplicates)
    let addedCount = 0;
    this.pendingConflicts.forEach(c => {
      const exists = window.app.state.conflicts.some(ex => 
        (ex.u === c.u && ex.v === c.v) || (ex.u === c.v && ex.v === c.u)
      );
      if (!exists) {
        window.app.state.conflicts.push({
          u: c.u,
          v: c.v,
          reason: c.reason || "Added via Natural Language parser"
        });
        addedCount++;
      }
    });

    window.app.saveStateToStorage();
    window.app.refreshUI();
    this.closeModal();

    // Clear quick input
    const inputQuick = document.getElementById('nl-input-quick');
    if (inputQuick) inputQuick.value = '';

    alert(`Successfully added ${addedCount} confirmed conflict edge(s) to graph G=(V,E)!`);
  }
}

window.NlParser = NlParser;
document.addEventListener('DOMContentLoaded', () => {
  window.nlParserInstance = new NlParser();
});
