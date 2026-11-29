# Viva Questions and Answers – GraphColor AI

Use these comprehensive questions and answers to prepare for your academic viva presentation and examination.

---

### Q1: What is the core discrete mathematics concept behind this project?
**Answer:**  
The project is built on **Graph Theory**, specifically the **Vertex Coloring Problem**. We model examination subjects as vertices $V$ and student enrolment conflicts as undirected edges $E$ in a simple graph $G = (V, E)$. Finding a conflict-free examination timetable corresponds to finding a **proper vertex coloring** where no two adjacent vertices share the same color. The chromatic number $\chi(G)$ represents the minimum number of time slots required.

---

### Q2: What is the difference between a vertex and an edge in your timetable model?
**Answer:**  
* **Vertex $v \in V$:** Represents an individual examination course (e.g., `CS301 - Data Structures`).
* **Edge $e = (u, v) \in E$:** Represents an undirected conflict between courses $u$ and $v$. An edge exists if one or more students are enrolled in both courses simultaneously, meaning the exams cannot be held at the same time.

---

### Q3: What is a "proper vertex coloring"?
**Answer:**  
A proper $k$-coloring of graph $G = (V, E)$ is an assignment of $k$ colors to the vertices such that for every edge $(u, v) \in E$, $\text{color}(u) \neq \text{color}(v)$. In our application, this guarantees that no two conflicting courses are assigned to the same examination time slot.

---

### Q4: Does Greedy Graph Coloring always give the optimal chromatic number $\chi(G)$?
**Answer:**  
**No.** Greedy coloring is a heuristic algorithm. It is mathematically guaranteed to produce a *proper (valid) coloring*, but it does *not* guarantee the *minimum (chromatic)* number of colors. The total number of colors used depends heavily on the ordering of vertices. For example, on a Crown Graph, an arbitrary vertex order can require $n/2$ colors instead of the optimal 2 colors.

---

### Q5: What is the Welsh-Powell variation of Greedy Coloring?
**Answer:**  
Welsh-Powell sorts the vertices in descending order of their degrees ($\Delta(G) = d(v_1) \ge d(v_2) \ge \dots \ge d(v_n)$) before applying the first-fit greedy color assignment. By coloring the most constrained (highest degree) vertices first, it avoids coloring conflicts later and often reduces the total number of colors compared to arbitrary ordering.

---

### Q6: How does the DSATUR algorithm work and why is it superior?
**Answer:**  
DSATUR (**Degree of Saturation**, Daniel Brélaz, 1979) dynamically re-evaluates uncolored vertices at every step instead of using a static initial ordering.  
* The **saturation degree $\rho(v)$** is the number of distinct colors assigned to already-colored neighbors of $v$.
* At each step, DSATUR chooses the uncolored vertex with the **maximum saturation degree**. Ties are broken by choosing the vertex with the maximum degree in the uncolored subgraph.
* DSATUR is proven to find the exact chromatic number for bipartite graphs, cycle graphs, and wheel graphs, and produces tighter colorings on realistic examination networks.

---

### Q7: What is Brooks' Theorem?
**Answer:**  
Brooks' Theorem (1941) states that for any connected undirected graph $G$ that is neither an odd cycle ($C_{2k+1}$) nor a complete graph ($K_n$):
$$\chi(G) \le \Delta(G)$$
Where $\Delta(G)$ is the maximum vertex degree in $G$.

---

### Q8: What role does Artificial Intelligence play in your project? Can AI color the graph?
**Answer:**  
**AI does NOT color the graph.** Graph coloring is solved strictly by deterministic mathematical algorithms written in Python and JavaScript.  
AI serves four specific purposes:
1. **Natural Language Conflict Entry:** Translating human English statements into structured vertices and conflict edges.
2. **User Confirmation Interface:** Presenting interpreted conflicts to the user for explicit confirmation before saving.
3. **Conversational Assistant:** Explaining timetable slots and graph theory concepts.
4. **Mathematical Explanation Engine:** Grounded reasoning explaining why two courses cannot share a slot based on actual graph edges and algorithm traces.

---

### Q9: What happens if an external AI API requires payment or goes offline?
**Answer:**  
Our system includes a **100% offline, deterministic mathematical reasoner and NLP fallback engine**. It parses conflicts and answers timetable questions without requiring any internet connection or paid API key.

---

### Q10: How do you mathematically validate that the timetable has zero conflicts?
**Answer:**  
We implement an **isolated, independent validation function** (`validate_coloring`). It iterates across every single undirected edge $(u, v) \in E$ and verifies that $\text{color}(u) \neq \text{color}(v)$. If any edge violates this invariant, the schedule is rejected. Every generated timetable passes this independent check with 100% verification.

---

### Q11: What is the time complexity of your algorithms?
**Answer:**  
* **Greedy Coloring:** $\mathcal{O}(V^2 + E)$ using adjacency lists.
* **DSATUR:** $\mathcal{O}(V^2)$ with priority queues or linear scans over saturation arrays.
* **Independent Validator:** $\mathcal{O}(E)$ as it performs a single pass over the edge list.

---

### Q12: How are time slots mapped from chromatic color classes?
**Answer:**  
Each color class $C_k = \{ v \in V \mid \text{color}(v) = k \}$ is an **independent set** (no two vertices in $C_k$ are connected by an edge). Each independent set is mapped to an examination slot. Slots are assigned to calendar dates and sessions (Morning 09:30–12:30 or Afternoon 14:00–17:00), automatically skipping Sundays according to examination regulations.
