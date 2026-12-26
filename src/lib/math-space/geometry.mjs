const EPS = 1e-8;
export const MAX_POINTS = 96;
export const MAX_EDGES = 384;

export const distance = (a, b) => Math.hypot(...a.map((value, i) => value - b[i]));

export function angle(a, pivot, b) {
  const left = a.map((value, i) => value - pivot[i]);
  const right = b.map((value, i) => value - pivot[i]);
  const norm = Math.hypot(...left) * Math.hypot(...right);
  if (norm < EPS) return null;
  const dot = left.reduce((sum, value, i) => sum + value * right[i], 0);
  return Math.acos(Math.max(-1, Math.min(1, dot / norm))) * 180 / Math.PI;
}

export function section(points, edges, axis, offset) {
  const hits = [];
  const add = point => {
    if (!hits.some(hit => distance(hit, point) < EPS)) hits.push(point);
  };
  for (const [start, end] of edges) {
    const a = points[start], b = points[end];
    const d0 = a[axis] - offset, d1 = b[axis] - offset;
    if (Math.abs(d0) < EPS) add([...a]);
    if (Math.abs(d1) < EPS) add([...b]);
    if (d0 * d1 < 0 && Math.abs(d0) >= EPS && Math.abs(d1) >= EPS) {
      const t = d0 / (d0 - d1);
      add(a.map((value, i) => value + (b[i] - value) * t));
    }
  }
  if (hits.length < 3) return hits;
  const [u, v] = [0, 1, 2].filter(i => i !== axis);
  const center = [u, v].map(i => hits.reduce((sum, hit) => sum + hit[i], 0) / hits.length);
  return hits.sort((a, b) => Math.atan2(a[v] - center[1], a[u] - center[0])
    - Math.atan2(b[v] - center[1], b[u] - center[0]));
}

export function barycentric(points, weights) {
  const total = weights.reduce((sum, value) => sum + value, 0);
  if (points.length < 3 || weights.length !== 3 || weights.some(value => !Number.isFinite(value)) || Math.abs(total) < EPS) return null;
  return points[0].map((_, i) => weights.reduce((sum, weight, n) => sum + weight * points[n][i], 0) / total);
}

export function preset(name) {
  let points, edges;
  if (name === "cube") {
    points = [[-2,-2,-2],[2,-2,-2],[2,2,-2],[-2,2,-2],[-2,-2,2],[2,-2,2],[2,2,2],[-2,2,2]];
    edges = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
  } else if (name === "tetrahedron") {
    points = [[-2,-1,-1],[2,-1,-1],[0,2,-1],[0,0,2.5]];
    edges = [[0,1],[1,2],[2,0],[0,3],[1,3],[2,3]];
  } else if (name === "pyramid") {
    points = [[-2,-2,-1],[2,-2,-1],[2,2,-1],[-2,2,-1],[0,0,2.5]];
    edges = [[0,1],[1,2],[2,3],[3,0],[0,4],[1,4],[2,4],[3,4]];
  } else {
    points = [[-3,-2],[3,-2],[0,2]];
    edges = [[0,1],[1,2],[2,0]];
  }
  return {points, edges, circles: []};
}

export function readDrawing(value, mode) {
  const dimension = mode === "solid" ? 3 : 2;
  const { version, mode: savedMode, points, edges, circles } = value || {};
  if (version !== 1 || savedMode !== mode || !Array.isArray(points) || points.length > MAX_POINTS ||
      !points.every(point => Array.isArray(point) && point.length === dimension &&
        point.every(n => typeof n === "number" && Number.isFinite(n) && Math.abs(n) <= 1000))) {
    throw new Error("Tệp không đúng định dạng hoặc sai chế độ.");
  }
  const pairs = list => Array.isArray(list) && list.length <= MAX_EDGES &&
    list.every(pair => Array.isArray(pair) && pair.length === 2 && pair[0] !== pair[1] &&
      pair.every(i => Number.isInteger(i) && i >= 0 && i < points.length));
  if (!pairs(edges) || !pairs(circles) || (mode === "solid" && circles.length)) {
    throw new Error("Tệp có cạnh hoặc đường tròn không hợp lệ.");
  }
  return { points, edges, circles };
}
