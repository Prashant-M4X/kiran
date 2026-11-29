/**
 * GraphColor AI - Client-Side Discrete Mathematics Graph Theory Engine
 * Mirror implementation of Greedy Coloring, DSATUR (Brélaz 1979),
 * and Independent Mathematical Edge Validator.
 */

class DmsEngine {
  static solve(graphData, options = {}) {
    const vertices = graphData.vertices || [];
    const rawEdges = graphData.edges || [];
    const algorithm = options.algorithm || 'dsatur';
    const slotsPerDay = options.slotsPerDay || 2;
    const startDate = options.startDate || '2026-12-01';
    const preference = options.preference || 'balance';

    // 1. Build Adjacency Graph
    const adj = {};
    vertices.forEach(v => adj[v] = new Set());
    
    const edgeList = [];
    rawEdges.forEach(([u, v]) => {
      if (u !== v && adj[u] && adj[v]) {
        adj[u].add(v);
        adj[v].add(u);
        const norm = u < v ? `${u}|${v}` : `${v}|${u}`;
        if (!edgeList.includes(norm)) {
          edgeList.push(norm);
        }
      }
    });

    const getDegree = (v) => adj[v] ? adj[v].size : 0;

    // 2. Execute Coloring Algorithm
    let coloringResult;
    if (algorithm === 'greedy') {
      coloringResult = this.runGreedy(vertices, adj, getDegree);
    } else {
      coloringResult = this.runDsatur(vertices, adj, getDegree);
    }

    // 3. Independent Edge Invariant Validation
    const validation = this.validate(edgeList, coloringResult.colorMap);

    // 4. Generate Timetable Slots
    const timetable = this.buildTimetable(
      coloringResult, 
      vertices.length, 
      edgeList.length, 
      slotsPerDay, 
      startDate, 
      preference
    );

    return {
      coloring: coloringResult,
      validation: validation,
      timetable: timetable
    };
  }

  static runGreedy(vertices, adj, getDegree) {
    if (vertices.length === 0) {
      return { algorithm: 'Greedy First-Fit', colorMap: {}, chromaticNumber: 0, colorClasses: {}, trace: [] };
    }

    // Welsh-Powell: sort descending by degree
    const sorted = [...vertices].sort((a, b) => getDegree(b) - getDegree(a) || a.localeCompare(b));
    const colorMap = {};
    const trace = [];

    sorted.forEach((v, idx) => {
      const neighborColors = new Set();
      adj[v].forEach(n => {
        if (colorMap[n] !== undefined) neighborColors.add(colorMap[n]);
      });

      let chosen = 1;
      while (neighborColors.has(chosen)) chosen++;

      colorMap[v] = chosen;
      trace.push({
        step: idx + 1,
        vertex: v,
        degree: getDegree(v),
        forbidden: Array.from(neighborColors),
        assigned: chosen
      });
    });

    const colorClasses = {};
    let chromaticNumber = 0;
    for (const v in colorMap) {
      const c = colorMap[v];
      if (!colorClasses[c]) colorClasses[c] = [];
      colorClasses[c].push(v);
      if (c > chromaticNumber) chromaticNumber = c;
    }

    return {
      algorithm: 'Greedy Coloring (Welsh-Powell)',
      colorMap,
      chromaticNumber,
      colorClasses,
      trace
    };
  }

  static runDsatur(vertices, adj, getDegree) {
    if (vertices.length === 0) {
      return { algorithm: 'DSATUR (Brélaz 1979)', colorMap: {}, chromaticNumber: 0, colorClasses: {}, trace: [] };
    }

    const uncolored = new Set(vertices);
    const colorMap = {};
    const trace = [];

    const getSaturation = (v) => {
      const colors = new Set();
      adj[v].forEach(n => {
        if (colorMap[n] !== undefined) colors.add(colorMap[n]);
      });
      return colors.size;
    };

    const getUncoloredDegree = (v) => {
      let count = 0;
      adj[v].forEach(n => {
        if (uncolored.has(n)) count++;
      });
      return count;
    };

    // Pick initial vertex with maximum degree
    let firstVertex = [...vertices].sort((a, b) => getDegree(b) - getDegree(a) || a.localeCompare(b))[0];
    colorMap[firstVertex] = 1;
    uncolored.delete(firstVertex);

    trace.push({
      step: 1,
      vertex: firstVertex,
      saturation: 0,
      assigned: 1
    });

    let step = 2;
    while (uncolored.size > 0) {
      let bestV = null;
      let maxSat = -1;
      let maxUncDeg = -1;

      uncolored.forEach(v => {
        const sat = getSaturation(v);
        const uncDeg = getUncoloredDegree(v);
        if (sat > maxSat || (sat === maxSat && uncDeg > maxUncDeg)) {
          maxSat = sat;
          maxUncDeg = uncDeg;
          bestV = v;
        }
      });

      const neighborColors = new Set();
      adj[bestV].forEach(n => {
        if (colorMap[n] !== undefined) neighborColors.add(colorMap[n]);
      });

      let chosen = 1;
      while (neighborColors.has(chosen)) chosen++;

      colorMap[bestV] = chosen;
      uncolored.delete(bestV);

      trace.push({
        step: step++,
        vertex: bestV,
        saturation: maxSat,
        assigned: chosen
      });
    }

    const colorClasses = {};
    let chromaticNumber = 0;
    for (const v in colorMap) {
      const c = colorMap[v];
      if (!colorClasses[c]) colorClasses[c] = [];
      colorClasses[c].push(v);
      if (c > chromaticNumber) chromaticNumber = c;
    }

    return {
      algorithm: 'DSATUR (Brélaz 1979)',
      colorMap,
      chromaticNumber,
      colorClasses,
      trace
    };
  }

  static validate(edgeList, colorMap) {
    const violations = [];
    edgeList.forEach(edgeStr => {
      const [u, v] = edgeStr.split('|');
      const cU = colorMap[u];
      const cV = colorMap[v];
      if (cU === undefined || cV === undefined) {
        violations.push({ u, v, reason: 'Uncolored vertex' });
      } else if (cU === cV) {
        violations.push({ u, v, reason: `Chromatic conflict: both share color ${cU}` });
      }
    });

    return {
      is_valid: violations.length === 0,
      checked_edges: edgeList.length,
      violations: violations,
      formula: '∀ (u,v) ∈ E: color(u) ≠ color(v)'
    };
  }

  static buildTimetable(coloring, numV, numE, slotsPerDay, startDateStr, preference) {
    const colorClasses = coloring.colorClasses;
    const sortedKeys = Object.keys(colorClasses).map(Number).sort((a, b) => a - b);
    
    let currentDate = new Date(startDateStr);
    if (isNaN(currentDate.getTime())) currentDate = new Date('2026-12-01');

    const sessions = ["Morning (09:30 - 12:30)", "Afternoon (14:00 - 17:00)", "Evening (17:30 - 20:30)"];
    const slots = [];
    let slotId = 1;
    let sessionIdx = 0;

    sortedKeys.forEach(colorNum => {
      // Skip Sundays
      while (currentDate.getDay() === 0) {
        currentDate.setDate(currentDate.getDate() + 1);
      }

      const sessionLabel = sessions[sessionIdx % slotsPerDay];
      const timeWindow = sessionIdx % 2 === 0 ? "09:30 - 12:30" : "14:00 - 17:00";
      const dateStr = currentDate.toISOString().split('T')[0];
      const dayName = currentDate.toLocaleDateString('en-US', { weekday: 'short' });

      slots.push({
        slotId: slotId++,
        colorNumber: colorNum,
        date: `${dateStr} (${dayName})`,
        session: sessionLabel,
        timeWindow: timeWindow,
        subjects: colorClasses[colorNum],
        count: colorClasses[colorNum].length
      });

      sessionIdx++;
      if (sessionIdx >= slotsPerDay) {
        sessionIdx = 0;
        const step = preference === 'spread' ? 2 : 1;
        currentDate.setDate(currentDate.getDate() + step);
      }
    });

    return {
      algorithm: coloring.algorithm,
      chromaticNumber: coloring.chromaticNumber,
      totalSlots: slots.length,
      slots: slots,
      metrics: {
        totalSubjects: numV,
        totalConflicts: numE,
        averageExamsPerSlot: (numV / Math.max(1, coloring.chromaticNumber)).toFixed(2)
      }
    };
  }
}

window.DmsEngine = DmsEngine;
