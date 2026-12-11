const test = require("node:test");
const assert = require("node:assert/strict");
const { NanoGraph } = require("./graph");

test("NanoGraph finds shortest weighted path via Dijkstra", () => {
  const g = new NanoGraph();
  g.addEdge("A", "B", 5).addEdge("A", "C", 1).addEdge("C", "B", 2);
  assert.deepEqual(g.dijkstra("A", "B"), { distance: 3, path: ["A", "C", "B"] });
});

test("NanoGraph computes normalized PageRank centrality", () => {
  const g = new NanoGraph();
  g.addEdge("A", "C").addEdge("B", "C").addEdge("C", "A");
  const ranks = g.pageRank();
  assert.equal(ranks[0].node, "C");
  const total = ranks.reduce((sum, r) => sum + r.score, 0);
  assert.ok(Math.abs(total - 1) < 0.01);
});
