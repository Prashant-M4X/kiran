from typing import Dict, Any

ACADEMIC_SAMPLES: Dict[int, Dict[str, Any]] = {
    1: {
        "id": 1,
        "name": "Computer Science Engineering Core (7 Subjects)",
        "description": "Standard 4th semester engineering curriculum with heavy core prereqs and minor electives.",
        "subjects": [
            {"code": "CS301", "name": "Data Structures & Algorithms", "dept": "CSE", "sem": 4, "students": 120},
            {"code": "CS302", "name": "Discrete Mathematics", "dept": "CSE", "sem": 4, "students": 120},
            {"code": "CS303", "name": "Computer Organization & Architecture", "dept": "CSE", "sem": 4, "students": 115},
            {"code": "CS304", "name": "Database Management Systems", "dept": "CSE", "sem": 4, "students": 125},
            {"code": "CS305", "name": "Operating Systems", "dept": "CSE", "sem": 4, "students": 120},
            {"code": "MA201", "name": "Linear Algebra & Probability", "dept": "Math", "sem": 4, "students": 90},
            {"code": "HS101", "name": "Professional Ethics & Values", "dept": "Humanities", "sem": 4, "students": 140}
        ],
        "conflicts": [
            {"u": "CS301", "v": "CS302", "reason": "All 4th sem CSE students enrolled"},
            {"u": "CS301", "v": "CS303", "reason": "Common cohort enrolment"},
            {"u": "CS301", "v": "CS304", "reason": "Common cohort enrolment"},
            {"u": "CS302", "v": "CS304", "reason": "Common cohort enrolment"},
            {"u": "CS302", "v": "MA201", "reason": "Shared math prerequisites"},
            {"u": "CS303", "v": "CS305", "reason": "Hardware architecture sequence"},
            {"u": "CS304", "v": "CS305", "reason": "Common CSE 4th sem core"},
            {"u": "MA201", "v": "HS101", "reason": "Minor elective overlap"}
        ]
    },
    2: {
        "id": 2,
        "name": "Multi-Department First Year Foundation (10 Subjects)",
        "description": "Inter-departmental subjects with cycles, triangles, and bipartite clustering.",
        "subjects": [
            {"code": "CS101", "name": "Introduction to Programming", "dept": "CSE", "sem": 2, "students": 180},
            {"code": "CS102", "name": "Data Structures Primer", "dept": "CSE", "sem": 2, "students": 180},
            {"code": "EC201", "name": "Digital Logic Design", "dept": "ECE", "sem": 2, "students": 140},
            {"code": "EC202", "name": "Signals and Systems", "dept": "ECE", "sem": 2, "students": 135},
            {"code": "ME301", "name": "Engineering Thermodynamics", "dept": "MECH", "sem": 2, "students": 110},
            {"code": "ME302", "name": "Fluid Mechanics", "dept": "MECH", "sem": 2, "students": 110},
            {"code": "MA101", "name": "Calculus & Ordinary Diff Eq", "dept": "Math", "sem": 2, "students": 250},
            {"code": "PH101", "name": "Engineering Physics", "dept": "Physics", "sem": 2, "students": 220},
            {"code": "CY101", "name": "Engineering Chemistry", "dept": "Chemistry", "sem": 2, "students": 210},
            {"code": "EE101", "name": "Basic Electrical Engineering", "dept": "EEE", "sem": 2, "students": 160}
        ],
        "conflicts": [
            {"u": "CS101", "v": "EC201", "reason": "Common First Year Group A"},
            {"u": "CS101", "v": "MA101", "reason": "Common First Year Group A"},
            {"u": "CS101", "v": "PH101", "reason": "Common First Year Group A"},
            {"u": "CS102", "v": "CS101", "reason": "Prerequisite conflict"},
            {"u": "EC201", "v": "EE101", "reason": "Circuits overlap"},
            {"u": "EC202", "v": "EE101", "reason": "Signals overlap"},
            {"u": "ME301", "v": "ME302", "reason": "Mech Core Cohort"},
            {"u": "ME301", "v": "MA101", "reason": "Calculus overlap"},
            {"u": "PH101", "v": "CY101", "reason": "Shared science block"},
            {"u": "MA101", "v": "PH101", "reason": "Basic Sciences Foundation"}
        ]
    },
    3: {
        "id": 3,
        "name": "Full University Exam Block (14 Subjects)",
        "description": "Dense multi-disciplinary graph with cross-departmental open electives.",
        "subjects": [
            {"code": "CS401", "name": "Machine Learning", "dept": "CSE", "sem": 6, "students": 130},
            {"code": "CS402", "name": "Computer Networks", "dept": "CSE", "sem": 6, "students": 130},
            {"code": "CS403", "name": "Compiler Design", "dept": "CSE", "sem": 6, "students": 125},
            {"code": "CS404", "name": "Artificial Intelligence", "dept": "CSE", "sem": 6, "students": 140},
            {"code": "CS405", "name": "Cloud Computing", "dept": "CSE", "sem": 6, "students": 110},
            {"code": "IT401", "name": "Information Security", "dept": "IT", "sem": 6, "students": 95},
            {"code": "IT402", "name": "Web Technologies", "dept": "IT", "sem": 6, "students": 105},
            {"code": "EC401", "name": "VLSI Design", "dept": "ECE", "sem": 6, "students": 90},
            {"code": "EC402", "name": "Embedded Systems", "dept": "ECE", "sem": 6, "students": 85},
            {"code": "EE401", "name": "Power Systems", "dept": "EEE", "sem": 6, "students": 75},
            {"code": "ME401", "name": "Heat Transfer", "dept": "MECH", "sem": 6, "students": 80},
            {"code": "CE401", "name": "Structural Analysis", "dept": "CIVIL", "sem": 6, "students": 70},
            {"code": "BM401", "name": "Engineering Economics", "dept": "Management", "sem": 6, "students": 200},
            {"code": "HS401", "name": "Intellectual Property Rights", "dept": "Humanities", "sem": 6, "students": 180}
        ],
        "conflicts": [
            {"u": "CS401", "v": "CS402", "reason": "CSE Sem 6 cohort"},
            {"u": "CS401", "v": "CS404", "reason": "AI/ML specialization overlap"},
            {"u": "CS402", "v": "CS403", "reason": "CSE Sem 6 cohort"},
            {"u": "CS403", "v": "CS404", "reason": "CSE Sem 6 cohort"},
            {"u": "CS401", "v": "IT401", "reason": "Joint elective pool"},
            {"u": "IT401", "v": "IT402", "reason": "IT Core cohort"},
            {"u": "CS402", "v": "IT402", "reason": "Network stack overlap"},
            {"u": "EC401", "v": "EC402", "reason": "ECE Core cohort"},
            {"u": "EC402", "v": "CS405", "reason": "IoT systems overlap"},
            {"u": "EE401", "v": "EC401", "reason": "Joint electrical track"},
            {"u": "ME401", "v": "CE401", "reason": "Applied Mechanics elective"},
            {"u": "BM401", "v": "HS401", "reason": "Common open elective"},
            {"u": "CS405", "v": "BM401", "reason": "Fintech open elective"},
            {"u": "CS404", "v": "EC402", "reason": "Robotics elective"}
        ]
    }
}
