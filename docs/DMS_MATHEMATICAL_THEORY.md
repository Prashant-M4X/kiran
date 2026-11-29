# Discrete Mathematics & Graph Theory Foundations

**Project:** GraphColor AI – Intelligent Examination Timetable Scheduler  
**Academic Module:** DMS Theory, Theorems, Proofs & Pseudocode  

---

## 1. Mathematical Formulation

Let the examination scheduling problem be modeled as an **undirected, simple, finite graph**:

$$G = (V, E)$$

Where:
* $V = \{ v_1, v_2, \dots, v_n \}$ is the set of **vertices**, representing distinct course examination subjects.
* $E \subseteq \{ \{u, v\} \mid u, v \in V, u \neq v \}$ is the set of **undirected edges**, representing a clash (conflict) between two courses due to common student enrolments.

### Graph Properties
1. **Order of $G$:** $|V| = n$ (Total number of examination courses).
2. **Size of $G$:** $|E| = m$ (Total number of conflicting course pairs).
3. **Degree of a Vertex $d(v)$:**
   $$d(v) = |\{ u \in V \mid (v, u) \in E \}|$$
   The degree $d(v)$ represents the total number of conflicting courses for course $v$.
4. **Maximum Degree $\Delta(G)$:**
   $$\Delta(G) = \max_{v \in V} d(v)$$
5. **Graph Density:**
   $$\text{Density}(G) = \frac{2 |E|}{|V|(|V| - 1)}$$

---

## 2. Proper Vertex Coloring & Chromatic Number $\chi(G)$

### Definition: Proper $k$-Coloring
A **proper $k$-coloring** of graph $G = (V, E)$ is a function:

$$c : V \to \{ 1, 2, \dots, k \}$$

such that for every edge $(u, v) \in E$:

$$c(u) \neq c(v)$$

### Definition: Chromatic Number $\chi(G)$
The **chromatic number $\chi(G)$** is the minimum integer $k$ for which $G$ admits a proper $k$-coloring:

$$\chi(G) = \min \{ k \in \mathbb{N}^+ \mid G \text{ is } k\text{-colorable} \}$$

**Practical Timetable Interpretation:** $\chi(G)$ represents the absolute **minimum number of distinct examination time slots** required to conduct all examinations without any student having two concurrent exams.

### Fundamental Theorems

#### Theorem 1: Degree Bound
For any graph $G$:
$$\chi(G) \le \Delta(G) + 1$$

#### Theorem 2: Brooks' Theorem (1941)
For any connected undirected graph $G$ that is neither an odd cycle $C_{2k+1}$ nor a complete graph $K_n$:
$$\chi(G) \le \Delta(G)$$

#### Theorem 3: Complete Graph $K_n$
For a complete graph $K_n$ (every course clashes with every other course):
$$\chi(K_n) = n$$

#### Theorem 4: Bipartite Graph
A graph $G$ is 2-colorable ($\chi(G) \le 2$) if and only if $G$ contains no odd cycles.

---

## 3. Algorithm 1: Greedy Coloring (Welsh-Powell)

### Description
Greedy coloring iterates through an ordered sequence of vertices and assigns each vertex the lowest available color not already used by its adjacent neighbors. In the **Welsh-Powell** variation, vertices are sorted in descending order of their vertex degree $d(v)$.

### Pseudocode
```
Algorithm GreedyWelshPowell(G = (V, E)):
  Input:  Undirected graph G
  Output: Color map c: V -> {1, 2, ...}

  1. Calculate degree d(v) for all v in V.
  2. Sort vertices in descending order of degree:
     [v_1, v_2, ..., v_n] such that d(v_1) >= d(v_2) >= ... >= d(v_n).
  3. Initialize c[v] = NULL for all v in V.
  4. For each v_i from i = 1 to n:
       forbidden_colors = { c[u] | u in Neighbors(v_i) and c[u] != NULL }
       c[v_i] = min { k in {1, 2, 3, ...} | k not in forbidden_colors }
  5. Return c
```

### Complexity
* Sorting vertices: $\mathcal{O}(V \log V)$
* Coloring iterations: $\mathcal{O}(V^2 + E)$
* Total Time Complexity: $\mathcal{O}(V^2)$ for adjacency matrix, $\mathcal{O}(V + E)$ for sparse adjacency list.

### Critical Academic Note
Greedy coloring guarantees a **proper coloring**, but does **not guarantee the optimal chromatic number $\chi(G)$**. The number of colors depends on the vertex ordering.

---

## 4. Algorithm 2: DSATUR (Daniel Brélaz, 1979)

### Description
DSATUR (**Degree of Saturation**) is an advanced dynamic heuristic algorithm. Instead of using a static initial ordering, DSATUR recalculates the **saturation degree $\rho(v)$** of every uncolored vertex at every single step.

$$\rho(v) = |\{ c(u) \mid u \in \text{Neighbors}(v) \text{ and } u \text{ is colored} \}|$$

The saturation degree $\rho(v)$ measures how constrained a vertex is by its already-colored neighbors.

### Pseudocode
```
Algorithm DSATUR(G = (V, E)):
  Input:  Undirected graph G
  Output: Color map c: V -> {1, 2, ...}

  1. Initialize c[v] = NULL for all v in V.
  2. Set Uncolored = V.
  3. Pick vertex v_first with maximum degree d(v_first) in G.
     c[v_first] = 1
     Remove v_first from Uncolored.
  4. While Uncolored is not empty:
       For each u in Uncolored:
         rho(u) = count of distinct colors in { c[w] | w in Neighbors(u) and c[w] != NULL }
         d_uncolored(u) = count of { w in Neighbors(u) | w in Uncolored }
       
       Select vertex u* with MAX rho(u*).
       Tie-Break: If multiple vertices have the same max rho, select u* with MAX d_uncolored(u*).
       Tie-Break 2: Arbitrary/lexicographical order.

       forbidden = { c[w] | w in Neighbors(u*) and c[w] != NULL }
       c[u*] = min { k in {1, 2, 3, ...} | k not in forbidden }
       Remove u* from Uncolored.
  5. Return c
```

### Advantages of DSATUR
* **Exact Chromatic Number:** Proven to find the exact chromatic number $\chi(G)$ for bipartite graphs, odd/even cycle graphs, and wheel graphs.
* **Near-Optimal on Realistic Graphs:** On practical university examination conflict networks, DSATUR consistently achieves or closely approximates the exact chromatic number $\chi(G)$ with zero backtracking.

---

## 5. Independent Mathematical Validator

To enforce academic rigor and verify that AI never overrides mathematical logic, the post-generation validator evaluates every undirected edge:

$$\forall (u, v) \in E \implies c(u) \neq c(v)$$

If $c(u) == c(v)$ for any $(u, v) \in E$, the validation status immediately returns `is_valid: False` with the exact violation details.
