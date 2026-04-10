// utils/algorithms.js

/**
 * Generate an Erdős–Rényi random graph
 * @param {number} n - Number of nodes
 * @param {number} p - Edge probability (0-1)
 * @returns {object} { nodes: [], links: [], adjacencyList: [] }
 */
export const generateRandomGraph = (n, p) => {
  const nodes = Array.from({ length: n }, (_, i) => ({ id: i, label: `Node ${i}` }));
  const links = [];
  const adjacencyList = Array.from({ length: n }, () => []);

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (Math.random() < p) {
        links.push({ source: i, target: j });
        adjacencyList[i].push(j);
        adjacencyList[j].push(i); // undirected
      }
    }
  }

  return { nodes, links, adjacencyList };
};

export const greedyColoring = (graph) => {
  const start = performance.now();
  const { adjacencyList } = graph;
  const n = adjacencyList.length;
  const result = new Array(n).fill(-1);
  
  if (n === 0) return { colors: result, numColors: 0, time: 0, name: "Greedy", complexity: { best: "O(V)", avg: "O(V + E)", worst: "O(V²)" } };

  result[0] = 0; 
  const available = new Array(n).fill(true);

  for (let u = 1; u < n; u++) {
    for (const neighbor of adjacencyList[u]) {
      if (result[neighbor] !== -1) available[result[neighbor]] = false;
    }
    
    let color;
    for (color = 0; color < n; color++) {
      if (available[color]) break;
    }
    result[u] = color;

    for (const neighbor of adjacencyList[u]) {
      if (result[neighbor] !== -1) available[result[neighbor]] = true;
    }
  }

  const end = performance.now();
  const numColors = new Set(result).size;
  return { colors: result, numColors, time: end - start, name: "Greedy", complexity: { best: "O(V)", avg: "O(V + E)", worst: "O(V²)" } };
};

export const welshPowellColoring = (graph) => {
  const start = performance.now();
  const { adjacencyList } = graph;
  const n = adjacencyList.length;
  const result = new Array(n).fill(-1);
  
  if (n === 0) return { colors: result, numColors: 0, time: 0, name: "Welsh-Powell", complexity: { best: "O(V log V)", avg: "O(V log V + E)", worst: "O(V²)" } };

  const nodesByDegree = adjacencyList
    .map((neighbors, i) => ({ id: i, degree: neighbors.length }))
    .sort((a, b) => b.degree - a.degree);

  let numColors = 0;

  for (let i = 0; i < n; i++) {
    const u = nodesByDegree[i].id;
    if (result[u] !== -1) continue;

    const currentColor = numColors++;
    result[u] = currentColor;

    for (let j = i + 1; j < n; j++) {
      const v = nodesByDegree[j].id;
      if (result[v] !== -1) continue;

      let isIndependent = true;
      for (const neighbor of adjacencyList[v]) {
        if (result[neighbor] === currentColor) {
          isIndependent = false;
          break;
        }
      }

      if (isIndependent) result[v] = currentColor;
    }
  }

  const end = performance.now();
  return { colors: result, numColors, time: end - start, name: "Welsh-Powell", complexity: { best: "O(V log V)", avg: "O(V log V + E)", worst: "O(V²)" } };
};

export const backtrackingColoring = (graph) => {
  const start = performance.now();
  const { adjacencyList } = graph;
  const n = adjacencyList.length;
  
  if (n === 0) return { colors: [], numColors: 0, time: 0, name: "Backtracking", complexity: { best: "O(V)", avg: "O(k^V)", worst: "O(k^V)" } };

  let bestColors = new Array(n).fill(-1);
  let minColorsFound = n;

  for (let m = 1; m <= n; m++) {
    const colors = new Array(n).fill(-1);
    const MAX_TIME_MS = 3000; 

    const isSafe = (v, c, curColors) => {
      for (const neighbor of adjacencyList[v]) {
        if (curColors[neighbor] === c) return false;
      }
      return true;
    };

    const solve = (v) => {
      if (performance.now() - start > MAX_TIME_MS) throw new Error("Timeout");
      if (v === n) return true;

      for (let c = 0; c < m; c++) {
        if (isSafe(v, c, colors)) {
          colors[v] = c;
          if (solve(v + 1)) return true;
          colors[v] = -1;
        }
      }
      return false;
    };

    try {
      if (solve(0)) {
        bestColors = [...colors];
        minColorsFound = m;
        break;
      }
    } catch(e) {
      const end = performance.now();
      return { 
        colors: bestColors, 
        numColors: "Timeout", 
        time: end - start, 
        name: "Backtracking", 
        complexity: { best: "O(V)", avg: "O(k^V)", worst: "O(k^V)" },
        error: "Execution limit exceeded"
      };
    }
  }

  const end = performance.now();
  return { colors: bestColors, numColors: minColorsFound, time: end - start, name: "Backtracking", complexity: { best: "O(V)", avg: "O(k^V)", worst: "O(k^V)" } };
};
