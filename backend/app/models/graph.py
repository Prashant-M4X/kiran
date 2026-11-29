from typing import List, Optional, Dict
from pydantic import BaseModel, Field

class Subject(BaseModel):
    code: str = Field(..., description="Unique subject code, e.g. CS301")
    name: str = Field(..., description="Descriptive subject title, e.g. Data Structures")
    dept: Optional[str] = Field("Computer Science", description="Department offering the subject")
    sem: Optional[int] = Field(4, description="Semester level")
    students: Optional[int] = Field(60, description="Approximate enrolled student count")

class ConflictEdge(BaseModel):
    u: str = Field(..., description="Subject code of first vertex")
    v: str = Field(..., description="Subject code of second vertex")
    reason: Optional[str] = Field("Common student batch enrollment clash", description="Reason for clash")

class GraphData(BaseModel):
    subjects: List[Subject] = []
    conflicts: List[ConflictEdge] = []

class TimetableOptions(BaseModel):
    algorithm: str = Field("dsatur", description="Coloring algorithm: 'dsatur' or 'greedy'")
    slotsPerDay: int = Field(2, description="Number of examination slots/sessions per day")
    startDate: str = Field("2026-12-01", description="Examination commencement date YYYY-MM-DD")
    preference: str = Field("balance", description="Optimization preference: 'balance', 'compact', 'spread'")

class NaturalLanguageParseRequest(BaseModel):
    text: str = Field(..., description="Natural language statement describing conflicts")
    existing_subjects: Optional[List[str]] = Field([], description="List of known subject codes")

class ChatRequest(BaseModel):
    question: str
    context: Optional[Dict] = None

class ConflictExplanationRequest(BaseModel):
    u: str
    v: str

class ColorExplanationRequest(BaseModel):
    code: str
