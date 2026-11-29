"""
Unit Test Suite for GraphColor AI Core Discrete Mathematics Engine
Tests:
- Graph representations (vertices, edges, degrees, density)
- Greedy coloring with Welsh-Powell ordering
- DSATUR graph coloring (Daniel Brélaz 1979)
- Independent Mathematical Edge Validator (∀(u,v) ∈ E: color(u) ≠ color(v))
- Complete graph K_n chromatic number: chi(K_n) = n
- Bipartite graph K_m,n chromatic number: chi(K_m,n) = 2
- Cycle graph C_5 chromatic number: chi(C_5) = 3
- Full university exam timetable generation and constraints
"""

import pytest
from backend.app.core.graph import ExaminationGraph
from backend.app.core.greedy import greedy_coloring
from backend.app.core.dsatur import dsatur_coloring
from backend.app.core.validator import validate_coloring
from backend.app.core.scheduler import generate_examination_timetable

def test_graph_properties():
    g = ExaminationGraph(["A", "B", "C"], [("A", "B"), ("B", "C")])
    assert len(g.vertices) == 3
    assert len(g.edge_list) == 2
    assert g.degree("B") == 2
    assert g.degree("A") == 1
    assert g.max_degree() == 2
    assert round(g.density(), 2) == 0.67

def test_complete_graph_kn():
    """For complete graph K_4, chromatic number chi(K_4) must be exactly 4."""
    vertices = ["K1", "K2", "K3", "K4"]
    edges = [
        ("K1", "K2"), ("K1", "K3"), ("K1", "K4"),
        ("K2", "K3"), ("K2", "K4"),
        ("K3", "K4")
    ]
    g = ExaminationGraph(vertices, edges)
    
    greedy_res = greedy_coloring(g)
    assert greedy_res["chromatic_number"] == 4
    
    dsatur_res = dsatur_coloring(g)
    assert dsatur_res["chromatic_number"] == 4
    
    val_greedy = validate_coloring(g, greedy_res["color_map"])
    assert val_greedy["is_valid"] is True
    
    val_dsatur = validate_coloring(g, dsatur_res["color_map"])
    assert val_dsatur["is_valid"] is True

def test_odd_cycle_c5():
    """For odd cycle C_5, chromatic number chi(C_5) must be 3."""
    vertices = ["v1", "v2", "v3", "v4", "v5"]
    edges = [
        ("v1", "v2"), ("v2", "v3"), ("v3", "v4"), ("v4", "v5"), ("v5", "v1")
    ]
    g = ExaminationGraph(vertices, edges)
    
    dsatur_res = dsatur_coloring(g)
    assert dsatur_res["chromatic_number"] == 3
    
    val = validate_coloring(g, dsatur_res["color_map"])
    assert val["is_valid"] is True
    assert val["violations_count"] == 0

def test_bipartite_graph():
    """For complete bipartite graph K_3,3, chromatic number chi(K_3,3) must be 2."""
    v_left = ["L1", "L2", "L3"]
    v_right = ["R1", "R2", "R3"]
    edges = [(l, r) for l in v_left for r in v_right]
    g = ExaminationGraph(v_left + v_right, edges)
    
    dsatur_res = dsatur_coloring(g)
    assert dsatur_res["chromatic_number"] == 2
    
    val = validate_coloring(g, dsatur_res["color_map"])
    assert val["is_valid"] is True

def test_validator_detects_clash():
    """Independent validator must detect if two adjacent vertices share a color."""
    g = ExaminationGraph(["A", "B"], [("A", "B")])
    invalid_color_map = {"A": 1, "B": 1} # CLASH!
    
    val = validate_coloring(g, invalid_color_map)
    assert val["is_valid"] is False
    assert val["violations_count"] == 1
    assert val["violations"][0]["type"] == "chromatic_clash"

def test_timetable_generator():
    """Full timetable generation pipeline produces conflict-free schedule."""
    subjects = ["CS101", "CS102", "MA101", "PH101"]
    conflicts = [("CS101", "CS102"), ("CS101", "MA101"), ("PH101", "MA101")]
    g = ExaminationGraph(subjects, conflicts)
    
    result = generate_examination_timetable(
        graph=g,
        algorithm="dsatur",
        slots_per_day=2,
        start_date_str="2026-12-01",
        preference="balance"
    )
    
    assert result["validation"]["is_valid"] is True
    assert result["timetable"]["chromaticNumber"] > 0
    assert len(result["timetable"]["slots"]) == result["timetable"]["chromaticNumber"]
    
    # Check that parallel exams within each slot have zero conflicts
    for slot in result["timetable"]["slots"]:
        slot_subjs = slot["subjects"]
        for i in range(len(slot_subjs)):
            for j in range(i + 1, len(slot_subjs)):
                u, v = slot_subjs[i], slot_subjs[j]
                assert (u, v) not in conflicts and (v, u) not in conflicts
