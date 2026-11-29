"""
GraphColor AI - Application Runner
Starts the FastAPI backend and serves the application frontend.
"""
import sys
import webbrowser
import uvicorn
from pathlib import Path

def main():
    root = Path(__file__).resolve().parent
    sys.path.insert(0, str(root))

    port = 8000
    host = "127.0.0.1"
    url = f"http://{host}:{port}"

    print("=" * 65)
    print("  GraphColor AI - Intelligent Examination Timetable Scheduler")
    print(f"  Running on: {url}")
    print("  DMS Graph Theory Engine: Greedy & DSATUR")
    print("  Academic Submission: December 10, 2026")
    print("=" * 65)

    uvicorn.run("backend.app.main:app", host=host, port=port, reload=True)

if __name__ == "__main__":
    main()
