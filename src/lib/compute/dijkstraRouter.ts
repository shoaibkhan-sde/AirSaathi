export interface PathEdge {
  to: string;
  distanceKm: number;
  exposureRate: number; // 1.0 = clean corridor, 3.5 = congested smog hotspot
}

export interface DijkstraResult {
  path: string[];
  totalDistanceKm: number;
  totalExposureScore: number;
}

function reconstructPath(previous: Record<string, string | null>, target: string): string[] {
  const path: string[] = [];
  let step: string | null = target;
  while (step !== null) {
    path.unshift(step);
    step = previous[step];
  }
  return path;
}

function findMinUnvisitedNode(
  unvisited: Set<string>,
  distances: Record<string, number>
): string | null {
  let closest: string | null = null;
  let minScore = Infinity;
  for (const node of unvisited) {
    if (distances[node] < minScore) {
      minScore = distances[node];
      closest = node;
    }
  }
  return closest;
}

function initDijkstraState(
  graph: Record<string, PathEdge[]>,
  start: string
): {
  distances: Record<string, number>;
  kmDistances: Record<string, number>;
  previous: Record<string, string | null>;
  unvisited: Set<string>;
} {
  const distances: Record<string, number> = {};
  const kmDistances: Record<string, number> = {};
  const previous: Record<string, string | null> = {};
  const unvisited = new Set<string>();

  for (const node of Object.keys(graph)) {
    distances[node] = Infinity;
    kmDistances[node] = Infinity;
    previous[node] = null;
    unvisited.add(node);
  }
  distances[start] = 0;
  kmDistances[start] = 0;

  return { distances, kmDistances, previous, unvisited };
}

export function dijkstraLowestExposure(
  graph: Record<string, PathEdge[]>,
  start: string,
  target: string
): DijkstraResult | null {
  if (!graph[start] || !graph[target]) return null;
  if (start === target) {
    return { path: [start], totalDistanceKm: 0, totalExposureScore: 0 };
  }

  const { distances, kmDistances, previous, unvisited } = initDijkstraState(graph, start);

  while (unvisited.size > 0) {
    const current = findMinUnvisitedNode(unvisited, distances);
    if (current === null || distances[current] === Infinity) break;

    if (current === target) {
      return {
        path: reconstructPath(previous, target),
        totalDistanceKm: Math.round(kmDistances[target] * 100) / 100,
        totalExposureScore: Math.round(distances[target] * 100) / 100,
      };
    }

    unvisited.delete(current);

    const neighbors = graph[current] ?? [];
    for (const edge of neighbors) {
      if (!unvisited.has(edge.to)) continue;
      const alt = distances[current] + edge.distanceKm * edge.exposureRate;
      if (alt < distances[edge.to]) {
        distances[edge.to] = alt;
        kmDistances[edge.to] = kmDistances[current] + edge.distanceKm;
        previous[edge.to] = current;
      }
    }
  }

  return null;
}
