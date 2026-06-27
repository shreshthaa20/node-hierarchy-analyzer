function hasCycle(nodes, adjacency) {
  const state = new Map();

  function visit(node) {
    if (state.get(node) === 1) {
      return true;
    }

    if (state.get(node) === 2) {
      return false;
    }

    state.set(node, 1);

    for (const child of adjacency.get(node) || []) {
      if (visit(child)) {
        return true;
      }
    }

    state.set(node, 2);
    return false;
  }

  return nodes.some((node) => visit(node));
}

function buildTree(node, adjacency) {
  const children = {};

  for (const child of adjacency.get(node) || []) {
    children[child] = buildTree(child, adjacency);
  }

  return children;
}

function calculateDepth(node, adjacency) {
  const children = adjacency.get(node) || [];

  if (children.length === 0) {
    return 1;
  }

  return 1 + Math.max(
    ...children.map((child) => calculateDepth(child, adjacency))
  );
}

function processGraph(data) {
  const validEdges = [];
  const invalidEntries = [];
  const duplicateEdges = [];

  const seenEdges = new Set();
  const reportedDuplicates = new Set();

  for (const rawEntry of data) {
    // Protect the API if someone sends a non-string value
    if (typeof rawEntry !== "string") {
      invalidEntries.push(String(rawEntry ?? ""));
      continue;
    }

    const entry = rawEntry.trim();
    const match = /^([A-Z])->([A-Z])$/.exec(entry);

    // Invalid format or self-loop
    if (!match || match[1] === match[2]) {
      invalidEntries.push(entry);
      continue;
    }

    // Report a repeated edge only once
    if (seenEdges.has(entry)) {
      if (!reportedDuplicates.has(entry)) {
        duplicateEdges.push(entry);
        reportedDuplicates.add(entry);
      }

      continue;
    }

    seenEdges.add(entry);

    validEdges.push({
      parent: match[1],
      child: match[2]
    });
  }
  const acceptedEdges = [];
  const parentOf = new Map();

  for (const edge of validEdges) {
    // A child may have only one parent.
    // The first encountered parent wins.
    if (parentOf.has(edge.child)) {
      continue;
    }

    parentOf.set(edge.child, edge.parent);
    acceptedEdges.push(edge);
  }

  const adjacency = new Map();

  for (const { parent, child } of acceptedEdges) {
    if (!adjacency.has(parent)) {
      adjacency.set(parent, []);
    }

    if (!adjacency.has(child)) {
      adjacency.set(child, []);
    }

    adjacency.get(parent).push(child);
  }

  const undirected = new Map();

  for (const node of adjacency.keys()) {
    undirected.set(node, []);
  }

  for (const { parent, child } of acceptedEdges) {
    undirected.get(parent).push(child);
    undirected.get(child).push(parent);
  }

  const visited = new Set();
  const components = [];

  for (const startingNode of undirected.keys()) {
    if (visited.has(startingNode)) {
      continue;
    }

    const queue = [startingNode];
    const nodes = [];

    visited.add(startingNode);

    while (queue.length > 0) {
      const currentNode = queue.shift();
      nodes.push(currentNode);

      for (const neighbor of undirected.get(currentNode)) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push(neighbor);
        }
      }
    }

    components.push(nodes);
  }

  const componentInfo = components.map((nodes) => {
    const roots = nodes.filter((node) => !parentOf.has(node));

    return {
      nodes,
      roots
    };
  });

  const hierarchies = componentInfo.map(({ nodes, roots }) => {
    if (hasCycle(nodes, adjacency)) {
      return {
        root: [...nodes].sort()[0],
        tree: {},
        has_cycle: true
      };
    }

    const root = roots[0];

    return {
      root,
      tree: {
        [root]: buildTree(root, adjacency)
      },
      depth: calculateDepth(root, adjacency)
    };
  });

  const nonCyclicTrees = hierarchies.filter(
    (hierarchy) => hierarchy.has_cycle !== true
  );
  const cyclicGroups = hierarchies.filter(
    (hierarchy) => hierarchy.has_cycle === true
  );

  const largestTree = nonCyclicTrees.reduce((largest, current) => {
    if (largest === null || current.depth > largest.depth) {
      return current;
    }

    if (current.depth === largest.depth && current.root < largest.root) {
      return current;
    }

    return largest;
  }, null);

  return {
    user_id: "shreshthamaheshwari_20062005",
    email_id: "shreshtha1483.be23@chitkarauniversity.edu.in",
    college_roll_number: "2311981483",
    hierarchies,
    invalid_entries: invalidEntries,
    duplicate_edges: duplicateEdges,
    summary: {
      total_trees: nonCyclicTrees.length,
      total_cycles: cyclicGroups.length,
      largest_tree_root: largestTree?.root || ""
    }
  };
}

module.exports = processGraph;
