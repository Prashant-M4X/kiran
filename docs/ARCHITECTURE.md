# GraphColor AI – System Architecture Documentation

**Project Title:** GraphColor AI – Intelligent Examination Timetable Scheduler  
**Submission Deadline:** December 10, 2026  
**Curriculum Domain:** Discrete Mathematics & Graph Theory (DMS) / Artificial Intelligence  

---

## 1. System Overview

GraphColor AI bridges rigorous **Discrete Mathematics (Graph Theory)** with modern **Full-Stack Engineering and Artificial Intelligence**. It models the university examination timetable scheduling problem as a classical **Vertex Coloring Problem** on an undirected simple graph $G = (V, E)$.

The system is architected around the core principle of **Mathematical Separation of Concerns**:
* **Graph Coloring and Slot Optimization** are executed **strictly through deterministic algorithms** (Greedy First-Fit / Welsh-Powell and DSATUR). AI is strictly prohibited from claiming to color the graph or overriding mathematical invariants.
* **Artificial Intelligence and NLP** are utilized strictly for user interaction, natural language conflict parsing (with explicit user confirmation before saving), and grounded mathematical explanations.
* An **Independent Mathematical Validator** verifies every single conflict edge $\forall (u, v) \in E: \text{color}(u) \neq \text{color}(v)$ post-generation.

---

## 2. High-Level Component Diagram

```
+--------------------------------------------------------------------------------+
|                        GraphColor AI Frontend (SPA)                           |
|                  HTML5 • Vanilla CSS3 Design System • Modern ES6               |
|                                                                                |
|  +--------------------+  +--------------------+  +--------------------------+  |
|  | Dashboard & Stats  |  | Subjects & Clashes |  | Interactive SVG Canvas   |  |
|  | - KPI Metric Cards |  | - Subject Vertex CRUD | - Dynamic Physics Force  |  |
|  | - Graph Invariants |  | - Edge Constraint CRUD| - Circular Layout         |  |
|  +--------------------+  +--------------------+  +--------------------------+  |
|  +--------------------+  +--------------------+  +--------------------------+  |
|  | Timetable Gen      |  | Natural Language   |  | AI Assistant & DMS Theory|  |
|  | - DSATUR / Greedy  |  | - Confirmation     |  | - LaTeX Theory Viewer    |  |
|  | - CSV & Printout   |    Preview Modal      |  | - Grounded Reasoner      |  |
|  +--------------------+  +--------------------+  +--------------------------+  |
+---------------------------------------+----------------------------------------+
                                        | HTTP REST API / LocalStorage Fallback
+---------------------------------------v----------------------------------------+
|                          FastAPI Backend (Python 3.14)                         |
|                                                                                |
|  +--------------------------------------------------------------------------+  |
|  |                        Discrete Mathematics Engine                       |  |
|  |  • backend/app/core/graph.py     - ExaminationGraph G=(V,E) Data Struct  |  |
|  |  • backend/app/core/greedy.py    - First-Fit & Welsh-Powell Algorithm    |  |
|  |  • backend/app/core/dsatur.py    - DSATUR Dynamic Saturation Engine      |  |
|  |  • backend/app/core/validator.py - Independent Edge Invariant Validator  |  |
|  |  • backend/app/core/scheduler.py - Session & Day Optimization Pipeline   |  |
|  +--------------------------------------------------------------------------+  |
|  +--------------------------------------------------------------------------+  |
|  |                    AI & Natural Language Processing                      |  |
|  |  • backend/app/ai/nl_parser.py   - Regex & NLP Conflict Sentence Parser  |  |
|  |  • backend/app/ai/explainer.py   - Grounded Graph Invariant Reasoner     |  |
|  |  • backend/app/ai/assistant.py   - Conversational Assistant (Dual-Mode)  |  |
|  +--------------------------------------------------------------------------+  |
|  +--------------------------------------------------------------------------+  |
|  |                           Persistence Layer                              |  |
|  |  • backend/app/data/database.py  - SQLite Database (timetable.db)        |  |
|  |  • backend/app/data/samples.py   - Preloaded Academic University Datasets|  |
|  +--------------------------------------------------------------------------+  |
+--------------------------------------------------------------------------------+
```

---

## 3. Core Modules & Data Flow

### 3.1 Data Flow Pipeline

1. **Graph Definition Phase:**
   - User enters subjects (Vertices $V$) and student clashes (Undirected Edges $E$).
   - Can also type natural English (e.g., *"Mathematics conflicts with Physics and Data Structures"*).
   - Natural language input routes through `NaturalLanguageConflictParser`, extracts candidate edges, and presents a **Confirmation Modal** before saving.
2. **Coloring & Scheduling Execution:**
   - The user selects algorithm (`DSATUR` or `Greedy`), sessions per day, start date, and optimization preference (`balance`, `compact`, `spread`).
   - `scheduler.generate_examination_timetable()` constructs `ExaminationGraph(V, E)`.
   - Executes the selected coloring algorithm, yielding chromatic partition $\{C_1, C_2, \dots, C_k\}$.
   - Immediately executes `validate_coloring()` to test every edge $(u, v) \in E$.
   - Maps chromatic partitions to concrete examination dates and sessions.
3. **Interactive Visualization:**
   - SVG canvas dynamically renders vertices as colored circles matching timetable slots.
   - Force-directed simulation smoothly clusters non-conflicting subjects and repels conflicting neighbors.
   - Hovering over any node dynamically highlights all conflicting neighbors in red and dims non-conflicting nodes.

---

## 4. API Specification

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Health check & AI provider status |
| `GET` | `/api/subjects` | List all registered subject vertices |
| `POST` | `/api/subjects` | Add a new subject vertex |
| `DELETE` | `/api/subjects/{code}` | Delete subject and cascade delete incident edges |
| `GET` | `/api/conflicts` | List all conflict edges |
| `POST` | `/api/conflicts` | Add undirected conflict edge between $u$ and $v$ |
| `DELETE` | `/api/conflicts/{u}/{v}` | Remove conflict edge |
| `POST` | `/api/solve` | Execute graph coloring & timetable generation |
| `POST` | `/api/ai/parse-conflict` | Parse English sentence into structured conflict pairs |
| `POST` | `/api/ai/explain-conflict` | Explain why subjects $u$ and $v$ can or cannot share slot |
| `POST` | `/api/ai/explain-color` | Trace why subject received its specific color slot |
| `POST` | `/api/ai/chat` | Conversational DMS and timetable assistant |
| `GET` | `/api/samples` | List preloaded academic benchmark datasets |
| `POST` | `/api/samples/{id}/load` | Load specific academic sample into database |
| `POST` | `/api/clear` | Clear all graph data |
