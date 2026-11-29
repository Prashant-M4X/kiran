"""
GraphColor AI - Natural Language Conflict Parser
Converts conversational English statements into structured vertices and undirected conflict edges.
Always requests user confirmation before committing to graph G = (V, E).
"""

import re
from typing import Dict, List, Any, Optional

class NaturalLanguageConflictParser:
    CONFLICT_CONNECTORS = [
        r"conflicts?\s+with",
        r"clashes?\s+with",
        r"has\s+conflict\s+with",
        r"overlaps?\s+with",
        r"cannot\s+overlap\s+with",
        r"share[s]?\s+students?\s+with",
        r"between\s+(.+?)\s+and\s+(.+)"
    ]

    @classmethod
    def parse_statement(cls, text: str, existing_subjects: Optional[List[str]] = None) -> Dict[str, Any]:
        """
        Parses sentences like:
        'Mathematics conflicts with Physics and Data Structures'
        or 'CS301 clashes with CS302, CS303 and MA201'
        or 'Conflict between CS101 and CS102'
        """
        cleaned = text.strip()
        existing_set = set(s.upper() for s in (existing_subjects or []))
        
        found_conflicts: List[Dict[str, str]] = []
        new_subjects: List[str] = []

        # Check 'between X and Y'
        between_match = re.search(r"between\s+([A-Za-z0-9_\s]+?)\s+and\s+([A-Za-z0-9_\s]+)", cleaned, re.IGNORECASE)
        if between_match:
            u_raw = between_match.group(1).strip()
            v_raw = between_match.group(2).strip()
            cls._add_conflict_pair(u_raw, v_raw, found_conflicts, new_subjects, existing_set)
            return cls._build_result(cleaned, found_conflicts, new_subjects)

        # Check standard connector: Left (u) <connector> Right list (v1, v2, ...)
        matched_connector = None
        for conn_pattern in cls.CONFLICT_CONNECTORS[:6]:
            match = re.search(conn_pattern, cleaned, re.IGNORECASE)
            if match:
                matched_connector = match
                break

        if matched_connector:
            left_part = cleaned[:matched_connector.start()].strip()
            right_part = cleaned[matched_connector.end():].strip()

            # Clean left side (strip leading 'Subject', 'Course', etc.)
            left_subj = re.sub(r"^(add\s+conflict\s+for|subject|course)\s+", "", left_part, flags=re.IGNORECASE).strip()

            # Split right side by commas, 'and', '&'
            right_subjs = re.split(r",|\s+and\s+|\s+&\s+", right_part)

            for raw_v in right_subjs:
                v_clean = raw_v.strip().rstrip(".,;")
                if v_clean:
                    cls._add_conflict_pair(left_subj, v_clean, found_conflicts, new_subjects, existing_set)

            return cls._build_result(cleaned, found_conflicts, new_subjects)

        # Fallback: Extract all capitalized subject codes (e.g. CS301, CS302) and cross-link if 2 or more
        code_matches = re.findall(r"\b[A-Z]{2,4}\s?\d{3,4}\b", cleaned)
        if len(code_matches) >= 2:
            base = code_matches[0].replace(" ", "").upper()
            for other in code_matches[1:]:
                other_code = other.replace(" ", "").upper()
                cls._add_conflict_pair(base, other_code, found_conflicts, new_subjects, existing_set)
            return cls._build_result(cleaned, found_conflicts, new_subjects)

        return {
            "success": False,
            "original_text": cleaned,
            "error": "Could not identify conflict pattern. Please use standard phrases like 'CS101 conflicts with CS102 and MA101'."
        }

    @classmethod
    def _add_conflict_pair(cls, u_raw: str, v_raw: str, conflicts: List[Dict[str, str]], new_subjects: List[str], existing_set: set):
        u_code = cls._normalize_code(u_raw)
        v_code = cls._normalize_code(v_raw)

        if not u_code or not v_code or u_code == v_code:
            return

        norm_pair = (u_code, v_code) if u_code < v_code else (v_code, u_code)
        
        # Check if already in conflicts list
        if not any(c["u"] == norm_pair[0] and c["v"] == norm_pair[1] for c in conflicts):
            conflicts.append({
                "u": norm_pair[0],
                "v": norm_pair[1],
                "reason": f"Derived from natural language input: '{u_raw}' clashes with '{v_raw}'"
            })

        for code in [u_code, v_code]:
            if code not in existing_set and code not in new_subjects:
                new_subjects.append(code)

    @classmethod
    def _normalize_code(cls, raw: str) -> str:
        s = raw.strip().rstrip(".,;")
        # If it looks like a course code e.g. "cs 301" -> "CS301"
        match = re.match(r"^([A-Za-z]{2,4})\s*(\d{3,4})$", s)
        if match:
            return f"{match.group(1).upper()}{match.group(2)}"
        # Otherwise return capitalized string
        return s.strip().title()

    @classmethod
    def _build_result(cls, original_text: str, conflicts: List[Dict[str, str]], new_subjects: List[str]) -> Dict[str, Any]:
        return {
            "success": len(conflicts) > 0,
            "original_text": original_text,
            "parsed_conflicts_count": len(conflicts),
            "conflicts": conflicts,
            "new_subjects_to_register": new_subjects,
            "requires_user_confirmation": True
        }
