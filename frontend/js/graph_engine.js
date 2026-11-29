/**
 * GraphColor AI - Interactive SVG Graph Visualization Engine
 * Pure SVG implementation featuring Force-Directed and Circular Mathematical Layouts,
 * real-time drag-and-drop, pan/zoom, dynamic chromatic coloring, and neighbor clash highlighting.
 */

class GraphVisualizer {
  constructor(svgId = 'svg-graph') {
    this.svg = document.getElementById(svgId);
    this.nodesLayer = document.getElementById('graph-layer-nodes');
    this.edgesLayer = document.getElementById('graph-layer-edges');
    this.legendContainer = document.getElementById('graph-legend');
    
    this.width = 1000;
    this.height = 600;
    this.viewBox = { x: 0, y: 0, w: this.width, h: this.height };
    this.zoomLevel = 1.0;
    
    this.layout = 'force'; // 'force' or 'circular'
    this.nodes = [];
    this.edges = [];
    this.simulationRunning = false;
    this.animFrameId = null;

    // Interaction state
    this.draggedNode = null;
    this.isPanning = false;
    this.panStart = { x: 0, y: 0 };
    this.hoveredNodeId = null;

    this.slotPalette = [
      '#3b82f6', '#10b981', '#f59e0b', '#ec4899', 
      '#8b5cf6', '#06b6d4', '#f97316', '#14b8a6', 
      '#6366f1', '#84cc16', '#d946ef', '#0ea5e9'
    ];

    this.initControls();
  }

  initControls() {
    // Zoom & Reset buttons
    document.getElementById('btn-zoom-in')?.addEventListener('click', () => this.zoom(0.8));
    document.getElementById('btn-zoom-out')?.addEventListener('click', () => this.zoom(1.25));
    document.getElementById('btn-zoom-reset')?.addEventListener('click', () => this.resetView());
    document.getElementById('btn-recenter-graph')?.addEventListener('click', () => this.resetView());

    // Layout switcher
    const layoutSelect = document.getElementById('select-graph-layout');
    if (layoutSelect) {
      layoutSelect.addEventListener('change', (e) => {
        this.layout = e.target.value;
        this.applyLayout();
      });
    }

    // Pan & Drag event listeners on SVG canvas
    this.svg.addEventListener('mousedown', (e) => this.onMouseDown(e));
    window.addEventListener('mousemove', (e) => this.onMouseMove(e));
    window.addEventListener('mouseup', () => this.onMouseUp());

    // Mouse wheel zoom
    this.svg.addEventListener('wheel', (e) => {
      e.preventDefault();
      const factor = e.deltaY > 0 ? 1.1 : 0.9;
      this.zoom(factor);
    }, { passive: false });
  }

  getSvgPoint(e) {
    const pt = this.svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    return pt.matrixTransform(this.svg.getScreenCTM().inverse());
  }

  onMouseDown(e) {
    if (e.target.closest('.graph-node-group')) {
      // Clicked on a node: start dragging
      const group = e.target.closest('.graph-node-group');
      const nodeId = group.getAttribute('data-id');
      this.draggedNode = this.nodes.find(n => n.id === nodeId);
    } else {
      // Clicked on background: start canvas panning
      this.isPanning = true;
      this.panStart = { x: e.clientX, y: e.clientY };
      this.svg.style.cursor = 'grabbing';
    }
  }

  onMouseMove(e) {
    if (this.draggedNode) {
      const pt = this.getSvgPoint(e);
      this.draggedNode.x = pt.x;
      this.draggedNode.y = pt.y;
      this.draggedNode.vx = 0;
      this.draggedNode.vy = 0;
      this.updatePositions();
    } else if (this.isPanning) {
      const dx = (e.clientX - this.panStart.x) * (this.viewBox.w / this.width);
      const dy = (e.clientY - this.panStart.y) * (this.viewBox.h / this.height);
      this.viewBox.x -= dx;
      this.viewBox.y -= dy;
      this.panStart = { x: e.clientX, y: e.clientY };
      this.updateViewBox();
    }
  }

  onMouseUp() {
    this.draggedNode = null;
    this.isPanning = false;
    this.svg.style.cursor = 'grab';
  }

  zoom(factor) {
    const newW = this.viewBox.w * factor;
    const newH = this.viewBox.h * factor;
    this.viewBox.x += (this.viewBox.w - newW) / 2;
    this.viewBox.y += (this.viewBox.h - newH) / 2;
    this.viewBox.w = newW;
    this.viewBox.h = newH;
    this.updateViewBox();
  }

  resetView() {
    this.viewBox = { x: 0, y: 0, w: this.width, h: this.height };
    this.updateViewBox();
    this.applyLayout();
  }

  updateViewBox() {
    this.svg.setAttribute('viewBox', `${this.viewBox.x} ${this.viewBox.y} ${this.viewBox.w} ${this.viewBox.h}`);
  }

  render() {
    const subjects = window.app.state.subjects || [];
    const conflicts = window.app.state.conflicts || [];
    const colorMap = window.app.state.coloringResult?.colorMap || {};

    // Keep existing coordinates if node already exists
    const existingMap = new Map(this.nodes.map(n => [n.id, n]));

    this.nodes = subjects.map((s, index) => {
      const existing = existingMap.get(s.code);
      return {
        id: s.code,
        name: s.name,
        dept: s.dept,
        sem: s.sem,
        colorNumber: colorMap[s.code] || null,
        x: existing ? existing.x : 500 + Math.cos((index / subjects.length) * 2 * Math.PI) * 200,
        y: existing ? existing.y : 300 + Math.sin((index / subjects.length) * 2 * Math.PI) * 200,
        vx: 0,
        vy: 0
      };
    });

    this.edges = conflicts.map(c => ({
      u: c.u,
      v: c.v,
      reason: c.reason
    }));

    this.drawElements();
    this.renderLegend();

    if (this.layout === 'force') {
      this.startForceSimulation();
    } else {
      this.applyCircularLayout();
    }
  }

  drawElements() {
    this.edgesLayer.innerHTML = '';
    this.nodesLayer.innerHTML = '';

    // Draw Edges
    this.edges.forEach(edge => {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('class', 'graph-edge');
      line.setAttribute('data-u', edge.u);
      line.setAttribute('data-v', edge.v);
      line.setAttribute('stroke', '#374151');
      line.setAttribute('stroke-width', '2.5');
      line.setAttribute('stroke-linecap', 'round');
      line.style.transition = 'stroke 0.2s, stroke-width 0.2s';
      this.edgesLayer.appendChild(line);
    });

    // Draw Nodes
    this.nodes.forEach(node => {
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('class', 'graph-node-group');
      g.setAttribute('data-id', node.id);
      g.style.cursor = 'pointer';

      // Outer Glow / Ring
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('r', '26');
      const fill = node.colorNumber 
        ? this.slotPalette[(node.colorNumber - 1) % this.slotPalette.length]
        : '#4b5563';
      circle.setAttribute('fill', fill);
      circle.setAttribute('stroke', '#111827');
      circle.setAttribute('stroke-width', '3');
      circle.setAttribute('filter', 'url(#shadow)');

      // Text label (Code)
      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('dy', '.3em');
      text.setAttribute('fill', '#ffffff');
      text.setAttribute('font-size', '11px');
      text.setAttribute('font-weight', '700');
      text.setAttribute('font-family', 'var(--font-mono)');
      text.setAttribute('pointer-events', 'none');
      text.textContent = node.id;

      // Slot badge label above node if colored
      if (node.colorNumber) {
        const slotBadge = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        slotBadge.setAttribute('text-anchor', 'middle');
        slotBadge.setAttribute('dy', '-32px');
        slotBadge.setAttribute('fill', '#9ca3af');
        slotBadge.setAttribute('font-size', '10px');
        slotBadge.setAttribute('font-weight', '600');
        slotBadge.setAttribute('pointer-events', 'none');
        slotBadge.textContent = `Slot ${node.colorNumber}`;
        g.appendChild(slotBadge);
      }

      g.appendChild(circle);
      g.appendChild(text);

      // Node hover events for clash inspection
      g.addEventListener('mouseenter', () => this.highlightNeighbors(node.id));
      g.addEventListener('mouseleave', () => this.clearHighlight());

      this.nodesLayer.appendChild(g);
    });

    this.updatePositions();
  }

  updatePositions() {
    const nodeMap = new Map(this.nodes.map(n => [n.id, n]));

    // Update lines
    const edgeLines = this.edgesLayer.querySelectorAll('.graph-edge');
    edgeLines.forEach(line => {
      const u = nodeMap.get(line.getAttribute('data-u'));
      const v = nodeMap.get(line.getAttribute('data-v'));
      if (u && v) {
        line.setAttribute('x1', u.x);
        line.setAttribute('y1', u.y);
        line.setAttribute('x2', v.x);
        line.setAttribute('y2', v.y);
      }
    });

    // Update node groups
    const nodeGroups = this.nodesLayer.querySelectorAll('.graph-node-group');
    nodeGroups.forEach(g => {
      const node = nodeMap.get(g.getAttribute('data-id'));
      if (node) {
        g.setAttribute('transform', `translate(${node.x}, ${node.y})`);
      }
    });
  }

  applyLayout() {
    if (this.layout === 'circular') {
      this.applyCircularLayout();
    } else {
      this.startForceSimulation();
    }
  }

  applyCircularLayout() {
    this.stopForceSimulation();
    const n = this.nodes.length;
    if (n === 0) return;

    const cx = 500;
    const cy = 300;
    const radius = Math.min(220, 160 + n * 6);

    this.nodes.forEach((node, i) => {
      const angle = (2 * Math.PI * i) / n - Math.PI / 2;
      node.x = cx + radius * Math.cos(angle);
      node.y = cy + radius * Math.sin(angle);
    });

    this.updatePositions();
  }

  startForceSimulation() {
    this.stopForceSimulation();
    let iterations = 0;
    const maxIterations = 200;

    const step = () => {
      if (iterations++ > maxIterations) {
        this.stopForceSimulation();
        return;
      }

      const cx = 500;
      const cy = 300;
      const kRepel = 7000;
      const kAttract = 0.05;
      const damping = 0.82;

      // 1. Repulsion between all node pairs
      for (let i = 0; i < this.nodes.length; i++) {
        for (let j = i + 1; j < this.nodes.length; j++) {
          const n1 = this.nodes[i];
          const n2 = this.nodes[j];
          let dx = n1.x - n2.x;
          let dy = n1.y - n2.y;
          let dist = Math.sqrt(dx * dx + dy * dy) || 1;
          if (dist < 400) {
            let force = kRepel / (dist * dist);
            let fx = (dx / dist) * force;
            let fy = (dy / dist) * force;
            n1.vx += fx;
            n1.vy += fy;
            n2.vx -= fx;
            n2.vy -= fy;
          }
        }
      }

      // 2. Spring attraction along conflict edges
      const nodeMap = new Map(this.nodes.map(n => [n.id, n]));
      this.edges.forEach(edge => {
        const u = nodeMap.get(edge.u);
        const v = nodeMap.get(edge.v);
        if (u && v) {
          let dx = v.x - u.x;
          let dy = v.y - u.y;
          let dist = Math.sqrt(dx * dx + dy * dy) || 1;
          let force = (dist - 140) * kAttract;
          let fx = (dx / dist) * force;
          let fy = (dy / dist) * force;
          u.vx += fx;
          u.vy += fy;
          v.vx -= fx;
          v.vy -= fy;
        }
      });

      // 3. Center gravity force
      this.nodes.forEach(node => {
        if (node === this.draggedNode) return;
        node.vx += (cx - node.x) * 0.01;
        node.vy += (cy - node.y) * 0.01;

        node.vx *= damping;
        node.vy *= damping;

        node.x += node.vx;
        node.y += node.vy;

        // Keep inside bounds
        node.x = Math.max(50, Math.min(950, node.x));
        node.y = Math.max(50, Math.min(550, node.y));
      });

      this.updatePositions();
      this.animFrameId = requestAnimationFrame(step);
    };

    this.simulationRunning = true;
    this.animFrameId = requestAnimationFrame(step);
  }

  stopForceSimulation() {
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
    this.simulationRunning = false;
  }

  highlightNeighbors(nodeId) {
    const neighborSet = new Set();
    this.edges.forEach(e => {
      if (e.u === nodeId) neighborSet.add(e.v);
      if (e.v === nodeId) neighborSet.add(e.u);
    });

    // Dim other nodes, highlight target and neighbors
    const groups = this.nodesLayer.querySelectorAll('.graph-node-group');
    groups.forEach(g => {
      const id = g.getAttribute('data-id');
      if (id === nodeId) {
        g.style.opacity = '1';
        g.querySelector('circle').setAttribute('stroke', '#ffffff');
        g.querySelector('circle').setAttribute('stroke-width', '4');
      } else if (neighborSet.has(id)) {
        g.style.opacity = '1';
        g.querySelector('circle').setAttribute('stroke', '#ef4444');
        g.querySelector('circle').setAttribute('stroke-width', '3');
      } else {
        g.style.opacity = '0.25';
        g.querySelector('circle').setAttribute('stroke', '#111827');
        g.querySelector('circle').setAttribute('stroke-width', '2');
      }
    });

    // Highlight incident edges
    const lines = this.edgesLayer.querySelectorAll('.graph-edge');
    lines.forEach(line => {
      const u = line.getAttribute('data-u');
      const v = line.getAttribute('data-v');
      if (u === nodeId || v === nodeId) {
        line.setAttribute('stroke', '#ef4444');
        line.setAttribute('stroke-width', '4');
        line.style.opacity = '1';
      } else {
        line.style.opacity = '0.15';
      }
    });
  }

  clearHighlight() {
    const groups = this.nodesLayer.querySelectorAll('.graph-node-group');
    groups.forEach(g => {
      g.style.opacity = '1';
      g.querySelector('circle').setAttribute('stroke', '#111827');
      g.querySelector('circle').setAttribute('stroke-width', '3');
    });

    const lines = this.edgesLayer.querySelectorAll('.graph-edge');
    lines.forEach(line => {
      line.setAttribute('stroke', '#374151');
      line.setAttribute('stroke-width', '2.5');
      line.style.opacity = '1';
    });
  }

  renderLegend() {
    if (!this.legendContainer) return;
    const coloring = window.app.state.coloringResult;
    if (!coloring || !coloring.chromaticNumber) {
      this.legendContainer.innerHTML = '<span style="color:var(--text-dim);">Run coloring to view slot color legend</span>';
      return;
    }

    let html = '<div style="font-weight:700; margin-right:0.5rem; color:var(--text-muted);">Slots:</div>';
    for (let c = 1; c <= coloring.chromaticNumber; c++) {
      const colorHex = this.slotPalette[(c - 1) % this.slotPalette.length];
      html += `
        <div class="legend-item">
          <span class="legend-dot" style="background:${colorHex};"></span>
          <span>Slot ${c}</span>
        </div>
      `;
    }
    this.legendContainer.innerHTML = html;
  }
}

// Instantiate graph visualizer once DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  window.graphVisualizer = new GraphVisualizer();
});
