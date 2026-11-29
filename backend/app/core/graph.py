"""
Graph Theory Core Representation for Examination Timetable Problem
Model: Simple Undirected Graph G = (V, E)
"""

from typing import List, Dict, Set, Tuple, Any

class ExaminationGraph:
    def __init__(self, vertices: List[str] = None, edges: List[Tuple[str, str]] = None):
        self.vertices: List[str] = list(vertices) if vertices else []
        self.adj_list: Dict[str, Set[str]] = {v: set() for v in self.vertices}
        self.edge_list: List[Tuple[str, str]] = []

        if edges:
            for u, v in edges:
                self.add_edge(u, v)

    def add_vertex(self, v: str):
        if v not in self.adj_list:
            self.vertices.append(v)
            self.adj_list[v] = set()

    def add_edge(self, u: str, v: str):
        if u == v:
            raise ValueError(f"Self-loop detected: vertex '{u}' cannot conflict with itself.")
        
        self.add_vertex(u)
        self.add_vertex(v)

        if v not in self.adj_list[u]:
            self.adj_list[u].add(v)
            self.adj_list[v].add(u)
            # Store normalized edge tuple
            norm_edge = (u, v) if u < v else (v, u)
            if norm_edge not in self.edge_list:
                self.edge_list.append(norm_edge)

    def degree(self, v: str) -> int:
        return len(self.adj_list.get(v, set()))

    def max_degree(self) -> int:
        if not self.vertices:
            return 0
        return max(self.degree(v) for v in self.vertices)

    def density(self) -> float:
        n = len(self.vertices)
        if n <= 1:
            return 0.0
        m = len(self.edge_list)
        return (2.0 * m) / (n * (n - 1))

    def neighbors(self, v: str) -> Set[str]:
        return self.adj_list.get(v, set())

    def to_dict(self) -> Dict[str, Any]:
        return {
            "order_V": len(self.vertices),
            "size_E": len(self.edge_list),
            "max_degree_delta": self.max_degree(),
            "density": round(self.density(), 4),
            "vertices": self.vertices,
            "edges": self.edge_list
        }
