"""
Unit Test Suite for AI Natural Language Conflict Parser & Grounded Explainer
"""

import pytest
from backend.app.ai.nl_parser import NaturalLanguageConflictParser
from backend.app.ai.explainer import MathematicalExplainer
from backend.app.core.graph import ExaminationGraph

def test_nl_parser_standard_sentence():
    sentence = "Mathematics conflicts with Physics and Data Structures"
    res = NaturalLanguageConflictParser.parse_statement(sentence)
    assert res["success"] is True
    assert res["parsed_conflicts_count"] == 2
    # Verify conflicts exist
    pairs = {(c["u"], c["v"]) for c in res["conflicts"]}
    assert ("Mathematics", "Physics") in pairs or ("Physics", "Mathematics") in pairs
    assert ("Data Structures", "Mathematics") in pairs or ("Mathematics", "Data Structures") in pairs

def test_nl_parser_course_codes():
    sentence = "CS301 clashes with CS302 and CS303"
    res = NaturalLanguageConflictParser.parse_statement(sentence)
    assert res["success"] is True
    assert len(res["conflicts"]) == 2

def test_nl_parser_between_syntax():
    sentence = "Add conflict between EC201 and EE101"
    res = NaturalLanguageConflictParser.parse_statement(sentence)
    assert res["success"] is True
    assert len(res["conflicts"]) == 1
    c = res["conflicts"][0]
    assert (c["u"], c["v"]) == ("EC201", "EE101") or (c["u"], c["v"]) == ("EE101", "EC201")

def test_mathematical_explainer_adjacent_edge():
    g = ExaminationGraph(["CS301", "CS302"], [("CS301", "CS302")])
    color_map = {"CS301": 1, "CS302": 2}
    exp = MathematicalExplainer.explain_conflict_clash("CS301", "CS302", g, color_map)
    assert exp["can_share_slot"] is False
    assert "CANNOT share" in exp["explanation"]

def test_mathematical_explainer_non_adjacent():
    g = ExaminationGraph(["CS301", "MA201"], [])
    color_map = {"CS301": 1, "MA201": 1}
    exp = MathematicalExplainer.explain_conflict_clash("CS301", "MA201", g, color_map)
    assert exp["can_share_slot"] is True
    assert "NOT directly connected" in exp["explanation"]
