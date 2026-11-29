"""
Greedy Graph Coloring Engine
Implements deterministic first-fit coloring with Welsh-Powell vertex ordering (descending degree).
Note: Greedy coloring guarantees a valid proper coloring, but does NOT guarantee the optimal chromatic number chi(G).
Time Complexity: O(V^2 + E)
"""

from typing import Dict, List, Any
from backend.app.core.graph import ExaminationGraph

def greedy_coloring(graph: ExaminationGraph, ordering: str = "degree_descending") -> Dict[str, Any]:
    """
    Executes Greedy First-Fit coloring on ExaminationGraph G.
    Returns:
      - color_map: Dict[vertex_code, color_int]
      - chromatic_number: max(color_map.values())
      - trace: step-by-step trace of choices for viva explanation
    """
    if not graph.vertices:
        return {
            "algorithm": "Greedy Coloring (First-Fit)",
            "color_map": {},
            "chromatic_number": 0,
            "color_classes": {},
            "trace": [],
            "notes": "Empty graph."
        }

    # Order vertices
    if ordering == "degree_descending":
        # Welsh-Powell heuristic ordering
        sorted_vertices = sorted(
            graph.vertices,
            key=lambda v: (graph.degree(v), v),
            reverse=True
        )
    else:
        # Natural order
        sorted_vertices = list(graph.vertices)

    color_map: Dict[str, int] = {}
    trace: List[Dict[str, Any]] = []

    for idx, v in enumerate(sorted_vertices, start=1):
        # Determine colors already taken by colored neighbors
        neighbor_colors = {
            color_map[neighbor]
            for neighbor in graph.neighbors(v)
            if neighbor in color_map
        }

        # First-fit: Find lowest positive integer not in neighbor_colors
        assigned_color = 1
        while assigned_color in neighbor_colors:
            assigned_color += 1

        color_map[v] = assigned_color

        trace.append({
            "step": idx,
            "vertex": v,
            "degree": graph.degree(v),
            "forbidden_colors": sorted(list(neighbor_colors)),
            "assigned_color": assigned_color,
            "reason": f"Smallest positive integer not taken by {len(neighbor_colors)} colored neighbor(s)"
        })

    chromatic_number = max(color_map.values()) if color_map else 0

    # Group vertices into chromatic color classes
    color_classes: Dict[int, List[str]] = {}
    for v, c in color_map.items():
        color_classes.setdefault(c, []).append(v)

    return {
        "algorithm": "Greedy Coloring (Welsh-Powell)",
        "ordering_used": ordering,
        "color_map": color_map,
        "colorMap": color_map,
        "chromatic_number": chromatic_number,
        "chromaticNumber": chromatic_number,
        "color_classes": color_classes,
        "colorClasses": color_classes,
        "trace": trace,
        "is_optimal_guarantee": False,
        "theoretical_bound": f"chi(G) <= Delta(G) + 1 = {graph.max_degree() + 1}"
    }
