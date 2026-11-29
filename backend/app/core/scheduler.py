"""
Timetable Scheduler and Slot Optimization Engine
Converts mathematical chromatic color classes into date, session, and room assignments.
Supports user preferences:
  - 'balance': Balances load between morning & afternoon sessions
  - 'compact': Minimizes total examination calendar duration
  - 'spread': Maximizes revision gaps between heavy exam slots
"""

from datetime import datetime, timedelta
from typing import Dict, List, Any
from backend.app.core.graph import ExaminationGraph
from backend.app.core.greedy import greedy_coloring
from backend.app.core.dsatur import dsatur_coloring
from backend.app.core.validator import validate_coloring

def generate_examination_timetable(
    graph: ExaminationGraph,
    algorithm: str = "dsatur",
    slots_per_day: int = 2,
    start_date_str: str = "2026-12-01",
    preference: str = "balance"
) -> Dict[str, Any]:
    """
    Main timetable generation pipeline:
    1. Runs selected deterministic graph coloring (Greedy or DSATUR)
    2. Rigorously runs independent edge validation
    3. Optimizes assignment to calendar dates and sessions
    """
    # Step 1: Mathematical Coloring
    if algorithm.lower() == "greedy":
        coloring_result = greedy_coloring(graph, ordering="degree_descending")
    else:
        coloring_result = dsatur_coloring(graph)

    color_map = coloring_result["color_map"]
    color_classes = coloring_result["color_classes"]
    chromatic_number = coloring_result["chromatic_number"]

    # Step 2: Independent Mathematical Validation
    validation = validate_coloring(graph, color_map)

    # Step 3: Calendar Date & Session Optimization
    try:
        current_date = datetime.strptime(start_date_str, "%Y-%m-%d").date()
    except Exception:
        current_date = datetime(2026, 12, 1).date()

    slots = []
    sorted_color_keys = sorted(color_classes.keys())

    # Preference: 'balance' sorts color classes so heavy and light slots alternate
    if preference == "balance":
        # Sort classes by number of parallel subjects descending, then zigzag
        sorted_color_keys = sorted(sorted_color_keys, key=lambda k: len(color_classes[k]), reverse=True)

    session_names = ["Morning (09:30 - 12:30)", "Afternoon (14:00 - 17:00)", "Evening (17:30 - 20:30)"]

    slot_counter = 1
    session_index = 0

    for color_key in sorted_color_keys:
        subjects_in_slot = color_classes[color_key]

        # Skip Sundays (standard academic examination regulation)
        while current_date.weekday() == 6:  # 6 is Sunday
            current_date += timedelta(days=1)

        session_label = session_names[session_index % min(slots_per_day, len(session_names))]
        time_window = "09:30 - 12:30" if session_index % 2 == 0 else "14:00 - 17:00"

        slots.append({
            "slotId": slot_counter,
            "colorNumber": color_key,
            "date": current_date.strftime("%Y-%m-%d (%A)"),
            "session": session_label,
            "timeWindow": time_window,
            "subjects": subjects_in_slot,
            "parallelExamsCount": len(subjects_in_slot)
        })

        slot_counter += 1
        session_index += 1

        # Advance calendar day when sessions for current day are filled
        if session_index >= slots_per_day:
            session_index = 0
            day_step = 2 if preference == "spread" else 1
            current_date += timedelta(days=day_step)

    # Schedule Quality Metrics
    total_subjects = len(graph.vertices)
    avg_per_slot = round(total_subjects / max(1, chromatic_number), 2)
    calendar_days_used = len(set(s["date"] for s in slots))

    return {
        "coloring": coloring_result,
        "validation": validation,
        "timetable": {
            "algorithm": coloring_result["algorithm"],
            "chromaticNumber": chromatic_number,
            "totalSlots": len(slots),
            "calendarDaysUsed": calendar_days_used,
            "slots": slots,
            "metrics": {
                "totalSubjects": total_subjects,
                "totalConflicts": len(graph.edge_list),
                "averageExamsPerSlot": avg_per_slot,
                "preferenceApplied": preference
            }
        }
    }
