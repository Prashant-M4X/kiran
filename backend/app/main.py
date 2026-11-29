from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path
from typing import List, Dict, Any

from backend.app.config import settings
from backend.app.models.graph import (
    Subject,
    ConflictEdge,
    GraphData,
    TimetableOptions,
    NaturalLanguageParseRequest,
    ChatRequest,
    ConflictExplanationRequest,
    ColorExplanationRequest
)
from backend.app.data import database
from backend.app.data.samples import ACADEMIC_SAMPLES
from backend.app.core.graph import ExaminationGraph
from backend.app.core.scheduler import generate_examination_timetable
from backend.app.ai.explainer import MathematicalExplainer
from backend.app.ai.nl_parser import NaturalLanguageConflictParser
from backend.app.ai.assistant import ConversationalAssistant

# Initialize SQLite database
database.init_db()

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Intelligent Examination Timetable Scheduler using Discrete Mathematics (Graph Theory) and AI",
)

# Enable CORS for local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health")
def health_check():
    has_api_key = bool(settings.GEMINI_API_KEY or settings.OPENAI_API_KEY)
    return {
        "status": "healthy",
        "project": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "ai_mode": "online_llm" if has_api_key else "offline_deterministic_fallback",
        "mathematical_engine": "Native Python Graph Theory (Greedy + DSATUR)"
    }

# ============================================================================
# SUBJECT & CONFLICT MANAGEMENT ENDPOINTS (Phase 2)
# ============================================================================

@app.get("/api/subjects", response_model=List[Dict[str, Any]])
def list_subjects():
    return database.get_all_subjects()

@app.post("/api/subjects")
def create_subject(subj: Subject):
    try:
        return database.add_subject(subj)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Subject could not be added: {str(e)}")

@app.delete("/api/subjects/{code}")
def remove_subject(code: str):
    success = database.delete_subject(code.upper())
    if not success:
        raise HTTPException(status_code=404, detail="Subject not found")
    return {"message": f"Subject {code} and incident conflict edges removed"}

@app.get("/api/conflicts", response_model=List[Dict[str, Any]])
def list_conflicts():
    return database.get_all_conflicts()

@app.post("/api/conflicts")
def create_conflict(conflict: ConflictEdge):
    if conflict.u == conflict.v:
        raise HTTPException(status_code=400, detail="Self-loops not allowed. A subject cannot clash with itself.")
    return database.add_conflict(conflict)

@app.delete("/api/conflicts/{u}/{v}")
def remove_conflict(u: str, v: str):
    success = database.delete_conflict(u, v)
    if not success:
        raise HTTPException(status_code=404, detail="Conflict edge not found")
    return {"message": f"Conflict edge between {u} and {v} removed"}

@app.get("/api/samples")
def list_samples():
    return [
        {"id": k, "name": v["name"], "description": v["description"], "subjects_count": len(v["subjects"]), "conflicts_count": len(v["conflicts"])}
        for k, v in ACADEMIC_SAMPLES.items()
    ]

@app.post("/api/samples/{sample_id}/load")
def load_sample_dataset(sample_id: int):
    if sample_id not in ACADEMIC_SAMPLES:
        raise HTTPException(status_code=404, detail=f"Sample dataset #{sample_id} not found")
    database.load_sample_into_db(sample_id)
    return {
        "message": f"Sample #{sample_id} loaded successfully",
        "sample": ACADEMIC_SAMPLES[sample_id]
    }

@app.post("/api/clear")
def clear_all_data():
    database.clear_all()
    return {"message": "All subjects and conflicts cleared"}

# ============================================================================
# GRAPH COLORING & TIMETABLE GENERATION (Phases 4, 5, 6)
# ============================================================================

from pydantic import BaseModel

class SolveRequest(BaseModel):
    graph: Dict[str, Any]
    options: Optional[Dict[str, Any]] = None

@app.post("/api/solve")
def solve_timetable(req: SolveRequest):
    vertices = req.graph.get("vertices", [])
    edges = req.graph.get("edges", [])
    opts = req.options or {}

    algorithm = opts.get("algorithm", "dsatur")
    slots_per_day = int(opts.get("slotsPerDay", 2))
    start_date = opts.get("startDate", "2026-12-01")
    preference = opts.get("preference", "balance")

    # If vertices not supplied in request payload, read from SQLite
    if not vertices:
        db_subjects = database.get_all_subjects()
        vertices = [s["code"] for s in db_subjects]
        db_conflicts = database.get_all_conflicts()
        edges = [[c["u"], c["v"]] for c in db_conflicts]

    exam_graph = ExaminationGraph(vertices=vertices, edges=edges)
    result = generate_examination_timetable(
        graph=exam_graph,
        algorithm=algorithm,
        slots_per_day=slots_per_day,
        start_date_str=start_date,
        preference=preference
    )
    return result

@app.get("/api/graph-summary")
def get_graph_summary():
    db_subjects = database.get_all_subjects()
    db_conflicts = database.get_all_conflicts()
    vertices = [s["code"] for s in db_subjects]
    edges = [[c["u"], c["v"]] for c in db_conflicts]
    exam_graph = ExaminationGraph(vertices=vertices, edges=edges)
    return exam_graph.to_dict()

# ============================================================================
# AI & NATURAL LANGUAGE ASSISTANT ENDPOINTS (Phases 7, 8)
# ============================================================================

@app.post("/api/ai/parse-conflict")
def parse_natural_language_conflict(req: NaturalLanguageParseRequest):
    return NaturalLanguageConflictParser.parse_statement(
        text=req.text,
        existing_subjects=req.existing_subjects
    )

@app.post("/api/ai/chat")
def chat_with_assistant(req: ChatRequest):
    return ConversationalAssistant.answer_query(
        question=req.question,
        context=req.context
    )

@app.post("/api/ai/explain-conflict")
def explain_conflict(req: ConflictExplanationRequest):
    db_subjects = database.get_all_subjects()
    db_conflicts = database.get_all_conflicts()
    vertices = [s["code"] for s in db_subjects]
    edges = [[c["u"], c["v"]] for c in db_conflicts]
    exam_graph = ExaminationGraph(vertices=vertices, edges=edges)
    
    # Solve graph to get color map
    res = generate_examination_timetable(exam_graph, algorithm="dsatur")
    color_map = res["coloring"]["color_map"]

    return MathematicalExplainer.explain_conflict_clash(
        u=req.u,
        v=req.v,
        graph=exam_graph,
        color_map=color_map
    )

@app.post("/api/ai/explain-color")
def explain_color_attribution(req: ColorExplanationRequest):
    db_subjects = database.get_all_subjects()
    db_conflicts = database.get_all_conflicts()
    vertices = [s["code"] for s in db_subjects]
    edges = [[c["u"], c["v"]] for c in db_conflicts]
    exam_graph = ExaminationGraph(vertices=vertices, edges=edges)
    
    res = generate_examination_timetable(exam_graph, algorithm="dsatur")
    return MathematicalExplainer.explain_color_assignment(
        v=req.code,
        graph=exam_graph,
        coloring_result=res["coloring"]
    )



# Mount frontend directory for static serving
FRONTEND_DIR = Path(__file__).resolve().parent.parent.parent / "frontend"
if FRONTEND_DIR.exists():
    app.mount("/", StaticFiles(directory=str(FRONTEND_DIR), html=True), name="frontend")


