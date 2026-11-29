# Project Demonstration Script – GraphColor AI

Use this script during your classroom or project evaluation presentation.

---

## Step 1: Introduction (1 Minute)
* *"Good morning/afternoon, evaluators. Today we present **GraphColor AI – Intelligent Examination Timetable Scheduler**."*
* *"Creating an examination timetable without student clashes is a classic NP-hard scheduling problem. In this project, we map this problem directly to **Discrete Mathematics Graph Theory**, specifically **Vertex Graph Coloring**, supplemented with AI for natural language interaction and explanations."*
* *"Crucially, all mathematical graph coloring is performed by our own deterministic algorithms. AI never replaces or fabricates graph theory results."*

---

## Step 2: System Architecture & Dashboard (2 Minutes)
* Open the browser at `http://127.0.0.1:8000`.
* Point out the **Dashboard**:
  * Show the KPI metric cards: **Vertices $|V|$**, **Edges $|E|$**, **Chromatic Number $\chi(G)$**, and the **Mathematical Integrity Badge**.
  * Explain the Graph Theory Model Summary table showing **Maximum Degree $\Delta(G)$**, **Graph Density**, and **Brooks' Theorem Upper Bound**.
* Click **"Load Academic Sample"** -> **Dataset 1: Computer Science Engineering (7 subjects, 8 conflicts)**.
  * Point out how the metrics immediately update in real time.

---

## Step 3: Interactive SVG Graph Visualizer (2 Minutes)
* Switch to the **Graph Visualizer** tab.
* Demonstrate interactive features:
  * Click and drag vertices to demonstrate the **Force-Directed physics simulation**.
  * Switch layout to **Circular DMS Layout** to show the classical discrete math circle representation.
  * Hover over a vertex (e.g. `CS301`): show how all its conflicting incident edges turn bright red while non-conflicting nodes are dimmed.
  * Point out the color badges on each node matching its assigned examination time slot.

---

## Step 4: Timetable Generation & Independent Validation (2 Minutes)
* Switch to the **Timetable Generator** tab.
* Demonstrate the parameters:
  * Select algorithm: **DSATUR (Brélaz 1979)**.
  * Slots per day: **2 Sessions (Morning & Afternoon)**.
  * Start date: `2026-12-01`.
  * Optimization preference: **Balance Morning / Afternoon Load**.
* Click **"Run Coloring & Build Schedule"**.
* Show the resulting **Official Examination Schedule** grid:
  * Point out parallel exams in each slot: e.g. subjects in Slot 1 have zero student clash.
  * Point out the **Independent Edge Check Passed** badge.
* Switch to **Validation & Analytics** tab:
  * Show the formula: $\forall (u, v) \in E \implies \text{color}(u) \neq \text{color}(v)$.
  * Show the live **Adjacency Matrix $[A]$** where $A[i,j] = 1$ denotes a conflict.
* Click **"Export CSV"** to demonstrate instant CSV generation.
* Click **"Printable Report"** to show official print/PDF preview.

---

## Step 5: Natural Language Conflict Entry & Confirmation Modal (2 Minutes)
* Switch to the **AI Assistant & NL** tab.
* In the Natural Language box, type:
  > *"Mathematics conflicts with Physics and Data Structures"*
* Click **"Interpret & Preview"**.
* **Highlight to Evaluators:**
  * Show the **Confirmation Modal** that pops up.
  * Point out: *"As per our project requirements, our natural language parser extracts the candidate conflict edges, but presents them to the user for explicit confirmation before committing them to graph $G=(V,E)$."*
* Click **"Confirm & Add to Graph"**.
* Show that the new vertices and edges are now part of the active graph.

---

## Step 6: Grounded AI Assistant & Explanation Engine (2 Minutes)
* In the Mathematical Conflict Reasoner:
  * Select Subject 1: `CS301` and Subject 2: `CS302`.
  * Click **"Generate Proof & Explanation"**.
  * Read out the explanation: *"Subjects CS301 and CS302 cannot share a slot because edge (CS301, CS302) exists in E..."*
* In the Subject Color Attribution section:
  * Select `CS301`.
  * Click **"Trace Algorithm Assignment"**.
  * Explain: *"The algorithm traces why CS301 received Color 1 based on neighbor restrictions."*
* In the chat box, ask:
  > *"Why doesn't Greedy coloring always find the chromatic number?"*
  * Show the grounded response explaining heuristic limitations.

---

## Step 7: DMS Learning Section & Conclusion (1 Minute)
* Switch to the **DMS Learning Section** tab.
* Show the LaTeX mathematical formulations, Brooks' Theorem, Greedy pseudocode, and DSATUR pseudocode.
* Conclude: *"GraphColor AI successfully models examination scheduling using Discrete Mathematics Graph Theory, guarantees 100% clash-free schedules through independent validation, and enhances student learning through grounded AI explanations. Thank you."*
