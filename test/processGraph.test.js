const test = require("node:test");
const assert = require("node:assert/strict");
const processGraph = require("../src/processGraph");

test("produces the challenge sample result", () => {
  const result = processGraph([
    "A->B", "A->C", "B->D", "C->E", "E->F",
    "X->Y", "Y->Z", "Z->X",
    "P->Q", "Q->R",
    "G->H", "G->H", "G->I",
    "hello", "1->2", "A->"
  ]);

  assert.deepEqual(result.hierarchies, [
    {
      root: "A",
      tree: { A: { B: { D: {} }, C: { E: { F: {} } } } },
      depth: 4
    },
    { root: "X", tree: {}, has_cycle: true },
    { root: "P", tree: { P: { Q: { R: {} } } }, depth: 3 },
    { root: "G", tree: { G: { H: {}, I: {} } }, depth: 2 }
  ]);
  assert.deepEqual(result.invalid_entries, ["hello", "1->2", "A->"]);
  assert.deepEqual(result.duplicate_edges, ["G->H"]);
  assert.deepEqual(result.summary, {
    total_trees: 3,
    total_cycles: 1,
    largest_tree_root: "A"
  });
});

test("trims entries, rejects self-loops, and reports duplicates once", () => {
  const result = processGraph([
    " A->B ", "A->B", "A->B", "A->A", "AB->C", "hello"
  ]);

  assert.deepEqual(result.invalid_entries, ["A->A", "AB->C", "hello"]);
  assert.deepEqual(result.duplicate_edges, ["A->B"]);
});

test("keeps the first parent encountered for a child", () => {
  const result = processGraph(["A->D", "B->D", "A->C"]);

  assert.deepEqual(result.hierarchies, [
    { root: "A", tree: { A: { D: {}, C: {} } }, depth: 2 }
  ]);
});

test("uses the lexicographically smaller root when depths tie", () => {
  const result = processGraph(["Z->Y", "A->B"]);

  assert.equal(result.summary.largest_tree_root, "A");
});

test("uses the smallest node as the root of a cyclic group", () => {
  const result = processGraph(["Z->X", "X->Z"]);

  assert.deepEqual(result.hierarchies, [
    { root: "X", tree: {}, has_cycle: true }
  ]);
});
