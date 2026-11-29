"""
Independent Mathematical Validator for Proper Graph Coloring
Theorem: A coloring c: V -> N is proper iff for all (u, v) in E, c(u) != c(v).
"""

from typing import Dict, List, Tuple, Any
from backend.app.core.graph import ExaminationGraph

def validate_coloring(graph: ExaminationGraph, color_map: Dict[str, int]) -> Dict[str, Any]:
    """
    Independently inspects every undirected edge in G=(V,E).
    Returns verified status, violation count, and list of any conflicting pairs.
    """
    violations = []
    checked_edges = 0

    for u, v in graph.edge_list:
        checked_edges += 1
        c_u = color_map.get(u)
        c_v = color_map.get(v)

        # Both vertices must have assigned colors
        if c_u is None or c_v is None:
            violations.append({
                "type": "uncolored_vertex",
                "u": u,
                "v": v,
                "detail": f"Vertex {u if c_u is None else v} has no assigned color"
            })
            continue

        # Invariant check: color(u) != color(v)
        if c_u == c_v:
            violations.append({
                "type": "chromatic_clash",
                "u": u,
                "v": v,
                "slot": c_u,
                "detail": f"Subjects '{u}' and '{v}' both share slot color {c_u} despite conflict edge"
            })

    is_valid = (len(violations) == 0)

    return {
        "is_valid": is_valid,
        "checked_edges": checked_edges,
        "violations_count": len(violations),
        "violations": violations,
        "mathematical_formula": "∀ (u,v) ∈ E: color(u) ≠ color(v)",
        "status_message": "Valid Proper Coloring" if is_valid else "Mathematical Invariant Violated"
    }
