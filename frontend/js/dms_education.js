/**
 * GraphColor AI - Educational Module, Grounded Reasoner, and Export Utilities
 */

class DmsExplainer {
  static answerQuestion(question, context) {
    const q = question.toLowerCase();
    const chromatic = context?.chromaticNumber || 3;
    const numV = window.app.state.subjects.length;
    const numE = window.app.state.conflicts.length;

    if (q.includes("chromatic") || q.includes("slots") || q.includes("chi")) {
      return {
        answer: `In our Discrete Mathematics model, the chromatic number **χ(G)** is the minimum number of time slots required so that no two conflicting courses share a slot. For our current graph with **${numV} vertices** and **${numE} edges**, the computed chromatic slots are **${chromatic}**.`
      };
    }

    if (q.includes("dsatur") && (q.includes("greedy") || q.includes("difference") || q.includes("better"))) {
      return {
        answer: `**DSATUR vs. Greedy Coloring:**\n\n• **Greedy (Welsh-Powell):** Colors vertices based on a single static sort (descending degree). Fast O(V²), but heuristic can yield extra slots.\n• **DSATUR (Brélaz 1979):** Dynamically picks the uncolored vertex with the highest saturation degree ρ(v) (distinct colors of colored neighbors) at every step. It guarantees exact chromatic numbers for bipartite, cycle, and wheel graphs.`
      };
    }

    if (q.includes("greedy") && (q.includes("optimal") || q.includes("fail") || q.includes("always"))) {
      return {
        answer: `**Important Viva Note:** Greedy coloring does **NOT** always yield the optimal chromatic number χ(G). It guarantees a valid proper coloring, but the number of colors depends strictly on the ordering of vertices. DSATUR provides much tighter, often optimal bounds.`
      };
    }

    if (q.includes("brooks") || q.includes("theorem") || q.includes("bound")) {
      return {
        answer: `**Brooks' Theorem (1941):** For any connected undirected graph that is neither complete (K_n) nor an odd cycle (C_{2k+1}), the chromatic number satisfies:\n\n**χ(G) ≤ Δ(G)**\n\nwhere Δ(G) is the maximum vertex degree.`
      };
    }

    return {
      answer: `You asked: *"${question}"*\n\nOur current examination graph models **${numV} course vertices** and **${numE} student clash edges**. All generated schedules strictly adhere to: **∀ (u,v) ∈ E: color(u) ≠ color(v)** with zero clashes.`
    };
  }
}

window.DmsExplainer = DmsExplainer;

class EducationAndExportsManager {
  constructor() {
    this.init();
  }

  init() {
    this.setupChatUI();
    this.setupExplanationEngine();
    this.setupExports();
  }

  setupChatUI() {
    const form = document.getElementById('chat-form');
    const input = document.getElementById('chat-user-input');
    const container = document.getElementById('chat-messages');

    if (!form || !input || !container) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;

      // Append user bubble
      const userBubble = document.createElement('div');
      userBubble.className = 'chat-bubble user';
      userBubble.textContent = text;
      container.appendChild(userBubble);
      input.value = '';
      container.scrollTop = container.scrollHeight;

      // Typing indicator
      const typingBubble = document.createElement('div');
      typingBubble.className = 'chat-bubble assistant';
      typingBubble.textContent = 'Analyzing graph theory invariants...';
      container.appendChild(typingBubble);
      container.scrollTop = container.scrollHeight;

      // Query AI assistant
      const context = {
        chromaticNumber: window.app.state.coloringResult?.chromaticNumber || 3,
        numVertices: window.app.state.subjects.length,
        numEdges: window.app.state.conflicts.length
      };

      const res = await window.apiClient.askAssistant(text, context);
      typingBubble.innerHTML = (res.answer || res.text || "I have analyzed your timetable query.").replace(/\n/g, '<br>');
      container.scrollTop = container.scrollHeight;
    });
  }

  setupExplanationEngine() {
    // Conflict Reasoner
    const btnExplainConflict = document.getElementById('btn-explain-conflict');
    if (btnExplainConflict) {
      btnExplainConflict.addEventListener('click', async () => {
        const u = document.getElementById('explain-subj-1')?.value;
        const v = document.getElementById('explain-subj-2')?.value;
        const box = document.getElementById('explanation-output-box');

        if (!u || !v) {
          alert("Please select both Subject 1 and Subject 2 to generate an explanation.");
          return;
        }

        if (box) {
          box.style.display = 'block';
          box.innerHTML = '<span style="color:var(--text-dim);">Querying mathematical invariants...</span>';
        }

        try {
          const res = await fetch('/api/ai/explain-conflict', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ u, v })
          });
          const data = await res.json();
          if (box) {
            box.innerHTML = `
              <div style="font-weight:700; color:${data.can_share_slot ? 'var(--success)' : 'var(--danger)'}; margin-bottom:0.5rem;">
                ${data.can_share_slot ? '✓ Compatible (No Direct Clash)' : '✗ Conflict Constraint Enforced'}
              </div>
              <div style="font-size:0.85rem; color:var(--text-main); line-height:1.6;">
                ${data.explanation}
              </div>
            `;
          }
        } catch (e) {
          // Client fallback explanation
          const isAdj = window.app.state.conflicts.some(c => 
            (c.u === u && c.v === v) || (c.u === v && c.v === u)
          );
          if (box) {
            box.innerHTML = isAdj 
              ? `<div style="color:var(--danger); font-weight:700;">✗ Direct Conflict Edge (${u}, ${v}) ∈ E</div><div style="margin-top:0.35rem;">Subjects ${u} and ${v} cannot share an exam slot because they have common enrolled students. The proper coloring invariant ∀(u,v)∈E: color(u)≠color(v) prohibits them from being scheduled at the same time.</div>`
              : `<div style="color:var(--success); font-weight:700;">✓ No Direct Conflict Edge</div><div style="margin-top:0.35rem;">Subjects ${u} and ${v} are not directly connected by an edge. They can safely share an examination time slot if hall capacity allows.</div>`;
          }
        }
      });
    }

    // Color Attribution Reasoner
    const btnExplainColor = document.getElementById('btn-explain-color-assignment');
    if (btnExplainColor) {
      btnExplainColor.addEventListener('click', async () => {
        const code = document.getElementById('explain-subj-color')?.value;
        const box = document.getElementById('color-explanation-output-box');

        if (!code) {
          alert("Please select a subject to trace its color assignment.");
          return;
        }

        if (box) {
          box.style.display = 'block';
          box.innerHTML = '<span style="color:var(--text-dim);">Tracing algorithm steps...</span>';
        }

        try {
          const res = await fetch('/api/ai/explain-color', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code })
          });
          const data = await res.json();
          if (box) {
            box.innerHTML = `
              <div style="font-weight:700; color:#a5b4fc; margin-bottom:0.35rem;">
                Attribution for Subject: ${data.vertex} (Slot ${data.assigned_color})
              </div>
              <div style="font-size:0.85rem; line-height:1.6; color:var(--text-main);">
                ${data.explanation}
              </div>
            `;
          }
        } catch (e) {
          const cMap = window.app.state.coloringResult?.colorMap || {};
          const color = cMap[code] || 1;
          if (box) {
            box.innerHTML = `Subject <strong>${code}</strong> was assigned <strong>Slot Color ${color}</strong> based on the first-fit invariant avoiding color clashes with its adjacent neighbors.`;
          }
        }
      });
    }
  }

  setupExports() {
    // Export CSV
    const btnCsv = document.getElementById('btn-export-csv');
    if (btnCsv) {
      btnCsv.addEventListener('click', () => {
        const timetable = window.app.state.timetable;
        if (!timetable || !timetable.slots || timetable.slots.length === 0) {
          alert("Please generate a timetable before exporting to CSV.");
          return;
        }

        let csv = 'Slot ID,Date,Session,Time Window,Slot Color Number,Parallel Subjects,Subject Names\n';
        timetable.slots.forEach(slot => {
          const subjNames = slot.subjects.map(code => {
            const full = window.app.state.subjects.find(s => s.code === code);
            return full ? full.name.replace(/,/g, '') : code;
          }).join('; ');

          csv += `SLOT-${slot.slotId},"${slot.date}","${slot.session}","${slot.timeWindow}",${slot.colorNumber},"${slot.subjects.join(', ')}","${subjNames}"\n`;
        });

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `Examination_Timetable_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      });
    }

    // Printable Report
    const btnPrint = document.getElementById('btn-print-timetable');
    if (btnPrint) {
      btnPrint.addEventListener('click', () => {
        const timetable = window.app.state.timetable;
        if (!timetable || !timetable.slots || timetable.slots.length === 0) {
          alert("Please generate a timetable before printing.");
          return;
        }
        window.app.switchView('timetable');
        setTimeout(() => window.print(), 200);
      });
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.educationManager = new EducationAndExportsManager();
});
