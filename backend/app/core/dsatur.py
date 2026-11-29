"""
DSATUR Graph Coloring Engine (Degree of Saturation - Daniel Brélaz, 1979)
Selects the uncolored vertex with the maximum saturation degree (number of distinct colors among colored neighbors).
Breaks ties by selecting the vertex with the maximum degree in the uncolored subgraph.
Produces exact chromatic number for bipartite, cycle, and wheel graphs, and optimal/near-optimal colorings for practical timetable graphs.
"""

from typing import Dict, List, Set, Any
from backend.app.core.graph import ExaminationGraph

def dsatur_coloring(graph: ExaminationGraph) -> Dict[str, Any]:
    """
    Executes DSATUR graph coloring algorithm on ExaminationGraph G.
    Returns:
      - color_map: Dict[vertex_code, color_int]
      - chromatic_number: max(color_map.values())
      - trace: step-by-step decision trace with saturation degrees
    """
    if not graph.vertices:
        return {
            "algorithm": "DSATUR (Brélaz 1979)",
            "color_map": {},
            "chromatic_number": 0,
            "color_classes": {},
            "trace": [],
            "notes": "Empty graph."
        }

    uncolored: Set[str] = set(graph.vertices)
    color_map: Dict[str, int] = {}
    trace: List[Dict[str, Any]] = []

    def get_saturation(v: str) -> int:
        """Count distinct colors used by colored neighbors of v."""
        return len({color_map[n] for n in graph.neighbors(v) if n in color_map})

    def get_uncolored_degree(v: str) -> int:
        """Count neighbors of v that are still uncolored."""
        return sum(1 for n in graph.neighbors(v) if n in uncolored)

    # Step 1: Initial vertex is the one with highest degree in G
    first_vertex = max(
        graph.vertices,
        key=lambda v: (graph.degree(v), v)
    )
    color_map[first_vertex] = 1
    uncolored.remove(first_vertex)

    trace.append({
        "step": 1,
        "selected_vertex": first_vertex,
        "saturation_degree": 0,
        "uncolored_degree": graph.degree(first_vertex),
        "assigned_color": 1,
        "selection_rationale": f"Max initial degree in G: d({first_vertex}) = {graph.degree(first_vertex)}"
    })

    step_counter = 2
    # Step 2: Iterate until all vertices are colored
    while uncolored:
        # Choose vertex with maximum saturation degree; tie-break by uncolored degree
        best_vertex = max(
            uncolored,
            key=lambda v: (get_saturation(v), get_uncolored_degree(v), v)
        )
        sat_deg = get_saturation(best_vertex)
        unc_deg = get_uncolored_degree(best_vertex)

        # Determine forbidden colors
        neighbor_colors = {
            color_map[n]
            for n in graph.neighbors(best_vertex)
            if n in color_map
        }

        # Find lowest available color
        chosen_color = 1
        while chosen_color in neighbor_colors:
            chosen_color += 1

        color_map[best_vertex] = chosen_color
        uncolored.remove(best_vertex)

        trace.append({
            "step": step_counter,
            "selected_vertex": best_vertex,
            "saturation_degree": sat_deg,
            "uncolored_degree": unc_deg,
            "forbidden_colors": sorted(list(neighbor_colors)),
            "assigned_color": chosen_color,
            "selection_rationale": f"Max saturation degree rho({best_vertex}) = {sat_deg}, tie-break uncolored degree = {unc_deg}"
        })
        step_counter += 1

    chromatic_number = max(color_map.values()) if color_map else 0

    # Group into chromatic classes
    color_classes: Dict[int, List[str]] = {}
    for v, c in color_map.items():
        color_classes.setdefault(c, []).append(v)

    return {
        "algorithm": "DSATUR (Brélaz 1979)",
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
