const form = document.querySelector("#graphForm");
const input = document.querySelector("#nodeInput");
const submitButton = document.querySelector("#submitButton");
const sampleButton = document.querySelector("#sampleButton");
const statusBadge = document.querySelector("#statusBadge");
const errorBox = document.querySelector("#errorBox");
const emptyState = document.querySelector("#emptyState");
const results = document.querySelector("#results");

const sampleData = [
  "A->B", "A->C", "B->D", "C->E", "E->F",
  "X->Y", "Y->Z", "Z->X",
  "P->Q", "Q->R",
  "G->H", "G->H", "G->I",
  "hello", "1->2", "A->"
];

function parseInput(value) {
  const trimmed = value.trim();

  if (!trimmed) {
    throw new Error("Enter at least one relationship.");
  }

  if (trimmed.startsWith("[")) {
    const parsed = JSON.parse(trimmed);

    if (!Array.isArray(parsed)) {
      throw new Error("The JSON value must be an array.");
    }

    return parsed;
  }

  return trimmed
    .split(/[\n,]+/)
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function makeTreeList(tree) {
  const list = document.createElement("ul");
  list.className = "tree";

  for (const [node, children] of Object.entries(tree)) {
    const item = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = node;
    item.append(label);

    if (Object.keys(children).length > 0) {
      const childList = makeTreeList(children);
      childList.className = "";
      item.append(childList);
    }

    list.append(item);
  }

  return list;
}

function makeSummaryCard(label, value) {
  const card = document.createElement("div");
  card.className = "summary-card";

  const caption = document.createElement("span");
  caption.textContent = label;

  const number = document.createElement("strong");
  number.textContent = value;

  card.append(caption, number);
  return card;
}

function makeTags(title, entries, className = "") {
  if (entries.length === 0) {
    return null;
  }

  const section = document.createElement("section");
  const heading = document.createElement("h3");
  heading.className = "section-title";
  heading.textContent = title;

  const list = document.createElement("div");
  list.className = "tag-list";

  entries.forEach((entry) => {
    const tag = document.createElement("span");
    tag.className = `tag ${className}`.trim();
    tag.textContent = entry || "(empty string)";
    list.append(tag);
  });

  section.append(heading, list);
  return section;
}

function renderResponse(data) {
  results.replaceChildren();

  const summaryGrid = document.createElement("div");
  summaryGrid.className = "summary-grid";
  summaryGrid.append(
    makeSummaryCard("Valid trees", data.summary.total_trees),
    makeSummaryCard("Cycles", data.summary.total_cycles),
    makeSummaryCard("Largest root", data.summary.largest_tree_root || "—")
  );
  results.append(summaryGrid);

  const hierarchyTitle = document.createElement("h3");
  hierarchyTitle.className = "section-title";
  hierarchyTitle.textContent = "Hierarchies";
  results.append(hierarchyTitle);

  const hierarchyList = document.createElement("div");
  hierarchyList.className = "hierarchy-list";

  if (data.hierarchies.length === 0) {
    const noTrees = document.createElement("p");
    noTrees.className = "empty-state";
    noTrees.textContent = "No valid relationships were found.";
    hierarchyList.append(noTrees);
  }

  data.hierarchies.forEach((hierarchy) => {
    const card = document.createElement("article");
    card.className = `hierarchy-card${hierarchy.has_cycle ? " cycle" : ""}`;

    const header = document.createElement("div");
    header.className = "hierarchy-header";

    const root = document.createElement("div");
    root.className = "root-label";
    const dot = document.createElement("span");
    dot.className = "node-dot";
    dot.textContent = hierarchy.root;
    root.append(dot, document.createTextNode(`Root ${hierarchy.root}`));

    const detail = document.createElement("span");
    detail.className = hierarchy.has_cycle ? "cycle-label" : "depth-label";
    detail.textContent = hierarchy.has_cycle
      ? "Cycle detected"
      : `Depth ${hierarchy.depth}`;

    header.append(root, detail);
    card.append(header);

    if (!hierarchy.has_cycle) {
      card.append(makeTreeList(hierarchy.tree));
    }

    hierarchyList.append(card);
  });

  results.append(hierarchyList);

  const invalidSection = makeTags("Invalid entries", data.invalid_entries);
  const duplicateSection = makeTags(
    "Duplicate edges",
    data.duplicate_edges,
    "duplicate"
  );

  if (invalidSection) results.append(invalidSection);
  if (duplicateSection) results.append(duplicateSection);

  const identity = document.createElement("div");
  identity.className = "identity";
  identity.textContent = `${data.user_id} · ${data.email_id} · ${data.college_roll_number}`;
  results.append(identity);

  const details = document.createElement("details");
  const summary = document.createElement("summary");
  summary.textContent = "View raw API response";
  const raw = document.createElement("pre");
  raw.textContent = JSON.stringify(data, null, 2);
  details.append(summary, raw);
  results.append(details);
}

function showError(message) {
  errorBox.textContent = message;
  errorBox.hidden = false;
  statusBadge.textContent = "Error";
  statusBadge.className = "status-badge error";
}

sampleButton.addEventListener("click", () => {
  input.value = sampleData.join("\n");
  input.focus();
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  errorBox.hidden = true;
  submitButton.disabled = true;
  statusBadge.textContent = "Working";
  statusBadge.className = "status-badge";

  try {
    const data = parseInput(input.value);
    const response = await fetch("/bfhl", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data })
    });

    const payload = await response.json();

    if (!response.ok) {
      throw new Error(payload.error || "The API request failed.");
    }

    renderResponse(payload);
    emptyState.hidden = true;
    results.hidden = false;
    statusBadge.textContent = "Complete";
    statusBadge.className = "status-badge success";
  } catch (error) {
    showError(error.message || "Something went wrong.");
  } finally {
    submitButton.disabled = false;
  }
});
