/**
 * GraphColor AI - API Client Layer
 * Handles communication with the FastAPI backend with seamless LocalStorage fallback.
 */

class ApiClient {
  constructor(baseUrl = '') {
    this.baseUrl = baseUrl;
    this.isOnline = false;
  }

  async checkHealth() {
    try {
      const response = await fetch(`${this.baseUrl}/api/health`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
      });
      if (response.ok) {
        this.isOnline = true;
        return await response.json();
      }
    } catch (e) {
      this.isOnline = false;
    }
    return {
      status: 'offline_mode',
      ai_mode: 'offline_deterministic_fallback',
      mathematical_engine: 'Client-side DMS Graph Engine'
    };
  }

  async solveTimetable(graphData, options) {
    if (this.isOnline) {
      try {
        const response = await fetch(`${this.baseUrl}/api/solve`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ graph: graphData, options: options })
        });
        if (response.ok) {
          return await response.json();
        }
      } catch (err) {
        console.warn('Backend solve error, falling back to client-side engine', err);
      }
    }
    // Client-side fallback using deterministic mathematical implementation
    return window.DmsEngine.solve(graphData, options);
  }

  async parseNaturalLanguage(text, existingSubjects) {
    if (this.isOnline) {
      try {
        const response = await fetch(`${this.baseUrl}/api/ai/parse-conflict`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, existing_subjects: existingSubjects })
        });
        if (response.ok) {
          return await response.json();
        }
      } catch (err) {
        console.warn('Backend NLP failed, falling back to local NLP parser', err);
      }
    }
    return window.NlParser.parse(text, existingSubjects);
  }

  async askAssistant(question, context) {
    if (this.isOnline) {
      try {
        const response = await fetch(`${this.baseUrl}/api/ai/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question, context })
        });
        if (response.ok) {
          return await response.json();
        }
      } catch (err) {
        console.warn('Backend chat failed, falling back to grounded reasoner', err);
      }
    }
    return window.DmsExplainer.answerQuestion(question, context);
  }
}

window.apiClient = new ApiClient();
