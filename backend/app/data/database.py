import sqlite3
from pathlib import Path
from typing import List, Dict, Any, Optional
from backend.app.config import settings
from backend.app.models.graph import Subject, ConflictEdge
from backend.app.data.samples import ACADEMIC_SAMPLES

DB_FILE = settings.DATA_DIR / "timetable.db"

def get_connection():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS subjects (
        code TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        dept TEXT DEFAULT 'Computer Science',
        sem INTEGER DEFAULT 4,
        students INTEGER DEFAULT 60
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS conflicts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        u TEXT NOT NULL,
        v TEXT NOT NULL,
        reason TEXT DEFAULT 'Common student batch enrollment clash',
        UNIQUE(u, v)
    );
    """)

    # Check if empty, populate with Sample 1
    cursor.execute("SELECT COUNT(*) as cnt FROM subjects")
    if cursor.fetchone()["cnt"] == 0:
        load_sample_into_db(1, cursor)

    conn.commit()
    conn.close()

def load_sample_into_db(sample_id: int, cursor=None):
    sample = ACADEMIC_SAMPLES.get(sample_id, ACADEMIC_SAMPLES[1])
    own_conn = False
    if cursor is None:
        conn = get_connection()
        cursor = conn.cursor()
        own_conn = True

    cursor.execute("DELETE FROM conflicts")
    cursor.execute("DELETE FROM subjects")

    for s in sample["subjects"]:
        cursor.execute(
            "INSERT INTO subjects (code, name, dept, sem, students) VALUES (?, ?, ?, ?, ?)",
            (s["code"], s["name"], s.get("dept", "CSE"), s.get("sem", 4), s.get("students", 60))
        )

    for c in sample["conflicts"]:
        cursor.execute(
            "INSERT OR IGNORE INTO conflicts (u, v, reason) VALUES (?, ?, ?)",
            (c["u"], c["v"], c.get("reason", "Common cohort"))
        )

    if own_conn:
        conn.commit()
        conn.close()

def get_all_subjects() -> List[Dict[str, Any]]:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT code, name, dept, sem, students FROM subjects ORDER BY code")
    rows = [dict(r) for r in cursor.fetchall()]
    conn.close()
    return rows

def add_subject(s: Subject) -> Dict[str, Any]:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO subjects (code, name, dept, sem, students) VALUES (?, ?, ?, ?, ?)",
        (s.code, s.name, s.dept, s.sem, s.students)
    )
    conn.commit()
    conn.close()
    return s.model_dump()

def delete_subject(code: str) -> bool:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM subjects WHERE code = ?", (code,))
    # Cascade delete incident conflicts
    cursor.execute("DELETE FROM conflicts WHERE u = ? OR v = ?", (code, code))
    conn.commit()
    changes = conn.total_changes
    conn.close()
    return changes > 0

def get_all_conflicts() -> List[Dict[str, Any]]:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT u, v, reason FROM conflicts ORDER BY id")
    rows = [dict(r) for r in cursor.fetchall()]
    conn.close()
    return rows

def add_conflict(c: ConflictEdge) -> Dict[str, Any]:
    conn = get_connection()
    cursor = conn.cursor()
    # Normalize order to prevent duplicate undirected edges
    u_norm, v_norm = (c.u, c.v) if c.u < c.v else (c.v, c.u)
    cursor.execute(
        "INSERT OR IGNORE INTO conflicts (u, v, reason) VALUES (?, ?, ?)",
        (u_norm, v_norm, c.reason)
    )
    conn.commit()
    conn.close()
    return {"u": u_norm, "v": v_norm, "reason": c.reason}

def delete_conflict(u: str, v: str) -> bool:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "DELETE FROM conflicts WHERE (u = ? AND v = ?) OR (u = ? AND v = ?)",
        (u, v, v, u)
    )
    conn.commit()
    changes = conn.total_changes
    conn.close()
    return changes > 0

def clear_all():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM conflicts")
    cursor.execute("DELETE FROM subjects")
    conn.commit()
    conn.close()
