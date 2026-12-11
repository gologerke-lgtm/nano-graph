class NanoGraph {
  constructor() {
    this.nodes = new Map();
    this.adj = new Map();
  }

  addNode(id, props = {}) {
    this.nodes.set(id, { id, ...props });
    if (!this.adj.has(id)) this.adj.set(id, []);
    return this;
  }

  addEdge(from, to, weight = 1, props = {}) {
    if (!this.nodes.has(from)) this.addNode(from);
    if (!this.nodes.has(to)) this.addNode(to);
    this.adj.get(from).push({ to, weight, ...props });
    return this;
  }

  bfs(start) {
    if (!this.nodes.has(start)) return [];
    const visited = new Set([start]);
    const queue = [start];
    const order = [];
    while (queue.length > 0) {
      const curr = queue.shift();
      order.push(curr);
      for (const edge of this.adj.get(curr) || []) {
        if (!visited.has(edge.to)) {
          visited.add(edge.to);
          queue.push(edge.to);
        }
      }
    }
    return order;
  }

  dijkstra(start, end) {
    const dist = new Map();
    const prev = new Map();
    const unvisited = new Set(this.nodes.keys());

    for (const id of unvisited) dist.set(id, Infinity);
    dist.set(start, 0);

    while (unvisited.size > 0) {
      let u = null;
      for (const id of unvisited) {
        if (u === null || dist.get(id) < dist.get(u)) u = id;
      }
      if (u === null || dist.get(u) === Infinity || u === end) break;
      unvisited.delete(u);

      for (const { to, weight } of this.adj.get(u) || []) {
        if (!unvisited.has(to)) continue;
        const alt = dist.get(u) + weight;
        if (alt < dist.get(to)) {
          dist.set(to, alt);
          prev.set(to, u);
        }
      }
    }

    const path = [];
    let curr = end;
    while (curr !== undefined) {
      path.unshift(curr);
      curr = prev.get(curr);
    }
    return dist.get(end) === Infinity
      ? { distance: Infinity, path: [] }
      : { distance: dist.get(end), path };
  }

  pageRank(damping = 0.85, iterations = 25) {
    const ids = Array.from(this.nodes.keys());
    const n = ids.length;
    if (n === 0) return [];
    let ranks = new Map(ids.map((id) => [id, 1 / n]));

    for (let i = 0; i < iterations; i++) {
      const next = new Map(ids.map((id) => [id, (1 - damping) / n]));
      for (const id of ids) {
        const edges = this.adj.get(id) || [];
        const share = ranks.get(id) / (edges.length || n);
        if (edges.length === 0) {
          for (const target of ids) next.set(target, next.get(target) + damping * share);
        } else {
          for (const { to } of edges) next.set(to, next.get(to) + damping * share);
        }
      }
      ranks = next;
    }

    return ids
      .map((node) => ({ node, score: Number(ranks.get(node).toFixed(4)) }))
      .sort((a, b) => b.score - a.score);
  }
}

if (require.main === module) {
  const g = new NanoGraph();
  g.addEdge("gateway", "auth", 2)
   .addEdge("gateway", "cache", 1)
   .addEdge("cache", "ledger", 2)
   .addEdge("auth", "ledger", 4)
   .addEdge("ledger", "audit", 1)
   .addEdge("audit", "gateway", 5);

  console.log("BFS from gateway:", g.bfs("gateway"));
  console.log("Shortest path gateway -> audit:", g.dijkstra("gateway", "audit"));
  console.log("\nService Centrality (PageRank):");
  console.table(g.pageRank());
}

module.exports = { NanoGraph };
