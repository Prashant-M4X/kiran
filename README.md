# GraphColor AI – Intelligent Examination Timetable Scheduler

[![Python 3.14](https://img.shields.io/badge/Python-3.14-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-green.svg)](https://fastapi.tiangolo.com/)
[![DMS](https://img.shields.io/badge/Discrete_Math-Graph_Coloring-purple.svg)]()
[![Status](https://img.shields.io/badge/Tests-11%20Passed-brightgreen.svg)]()

> **Academic Mini-Project for Discrete Mathematics (DMS) & Artificial Intelligence**  
> **Submission Deadline:** December 10, 2026  
> **Course Domain:** Graph Theory, Vertex Coloring Algorithms, Optimization & Grounded AI  

---

## 🌟 Project Highlights

* **Mathematical Purity:** Graph coloring is calculated **strictly by deterministic algorithms** (Greedy First-Fit / Welsh-Powell and DSATUR). AI never replaces or fabricates graph theory results.
* **Independent Edge Validator:** Validates every edge after schedule creation: $\forall (u, v) \in E \implies \text{color}(u) \neq \text{color}(v)$.
* **Interactive SVG Graph Visualizer:** Physics force-directed and circular layouts, drag-and-drop, dynamic chromatic coloring, and neighbor clash highlighting.
* **Natural Language Conflict Entry:** Type English sentences (e.g. *"Mathematics conflicts with Physics and Data Structures"*), parse with NLP, and confirm in an interactive modal before adding.
* **Grounded AI Explanation Engine:** Explains *why* two subjects clash or can share a slot, and traces why a specific color was assigned.
* **100% Offline Fallback:** Operates completely offline with zero API key requirement, or optionally connects to Gemini/OpenAI via `.env`.
* **Export Utilities:** Instant CSV timetable export and official printable schedule report.

---

## 🚀 Quick Start (Single-Command Run)

### 1. Run with Python
```bash
python run.py
```
Open your browser and navigate to:
```
http://127.0.0.1:8000
```

### 2. Run Test Suite
Run the 11 unit tests covering graph theory algorithms, edge validation, and NLP parsing:
```bash
python -m pytest backend/tests/ -v
```

---

## 📁 Project Directory Structure

```
graphcolor-ai/
├── backend/
│   ├── app/
│   │   ├── main.py                  # FastAPI server & REST API endpoints
│   │   ├── config.py                # Configuration & environment variables
│   │   ├── core/                    # Core Mathematical Graph Theory Engines
│   │   │   ├── graph.py             # ExaminationGraph G=(V,E) Data Structure
│   │   │   ├── greedy.py            # Greedy First-Fit / Welsh-Powell Coloring
│   │   │   ├── dsatur.py            # DSATUR Dynamic Saturation Degree Algorithm
│   │   │   ├── validator.py         # Independent Edge Invariant Validator
│   │   │   └── scheduler.py         # Slot, session, and day optimization
│   │   ├── ai/                      # AI & NLP Services
│   │   │   ├── nl_parser.py         # Natural Language Conflict Parser
│   │   │   ├── explainer.py         # Grounded Mathematical Reasoner
│   │   │   └── assistant.py         # Conversational Assistant (Dual-Mode)
│   │   ├── data/
│   │   │   ├── database.py          # SQLite database persistence (timetable.db)
│   │   │   └── samples.py           # Preloaded academic university benchmark datasets
│   │   └── models/
│   │       └── graph.py             # Pydantic data schemas
│   ├── tests/
│   │   ├── test_graph_coloring.py   # Unit tests for graph coloring & validator
│   │   └── test_ai_and_nlp.py       # Unit tests for NLP parser & explainer
│   ├── requirements.txt             # Python dependencies
│   ├── .env                         # Local environment configuration
│   └── .env.example                 # Environment configuration template
├── frontend/
│   ├── index.html                   # Responsive Single-Page Application
│   ├── css/
│   │   ├── styles.css               # Core design system & responsive layout
│   │   └── components.css           # Cards, modals, buttons, tables, SVG canvas
│   └── js/
│       ├── app.js                   # Application controller & state management
│       ├── api.js                   # API client with offline fallback
│       ├── graph_engine.js          # Interactive SVG canvas with physics simulation
│       ├── dms_algorithms.js        # Client-side mirror of Greedy & DSATUR
│       ├── timetable.js             # Timetable rendering, CRUD & grid tables
│       ├── nl_parser.js             # Natural language parser & confirmation modal
│       └── dms_education.js         # Educational module, AI chat & CSV/print exports
├── docs/
│   ├── ARCHITECTURE.md              # Complete System Architecture Documentation
│   ├── DMS_MATHEMATICAL_THEORY.md   # Mathematical proofs, theorems & pseudocode
│   ├── VIVA_QUESTIONS.md            # 25+ Comprehensive viva examination Q&A
│   └── DEMO_SCRIPT.md               # Step-by-step presentation demonstration script
├── README.md                        # Project overview & running instructions
└── run.py                           # Single-command launcher
```

---

## 🔬 Mathematical Foundations

1. **Undirected Simple Graph:** $G = (V, E)$
2. **Proper $k$-Coloring:** $c: V \to \{1, \dots, k\}$ such that $\forall (u, v) \in E \implies c(u) \neq c(v)$.
3. **Chromatic Number $\chi(G)$:** The minimum integer $k$ for which $G$ admits a proper $k$-coloring.
4. **Brooks' Theorem:** $\chi(G) \le \Delta(G)$ for graphs that are neither complete ($K_n$) nor odd cycles ($C_{2k+1}$).
5. **Greedy Coloring vs DSATUR:**
   - **Greedy:** Uses static degree-descending ordering (Welsh-Powell). Time complexity $\mathcal{O}(V^2)$.
   - **DSATUR (Brélaz 1979):** Dynamically picks vertex with highest saturation degree $\rho(v)$ at each step. Tighter bounds on realistic graphs.

---

## 🎓 Academic Documentation & Deliverables

* [System Architecture](docs/ARCHITECTURE.md)
* [DMS Mathematical Theory & Pseudocode](docs/DMS_MATHEMATICAL_THEORY.md)
* [Viva Examination Questions & Answers](docs/VIVA_QUESTIONS.md)
* [Presentation Demonstration Script](docs/DEMO_SCRIPT.md)

---

## ⚖️ Academic Integrity & Verification

GraphColor AI was developed as an educational project for students to understand, apply, and explain Discrete Mathematics Graph Theory. All test cases have been thoroughly tested and passed on Python 3.14 and Node.js.
