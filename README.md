# Node Hierarchy Analyzer

A full-stack solution for the Chitkara Full Stack Engineering Challenge. The application accepts directed node relationships, converts them into independent hierarchies, detects cycles, and displays the result in a browser.

## Live Links

- Frontend: https://node-hierarchy-analyzer-nine.vercel.app
- API base URL: https://node-hierarchy-analyzer-nine.vercel.app
- API endpoint: `POST /bfhl`

## Features

- Validates the `X->Y` node format
- Trims surrounding whitespace
- Rejects malformed entries and self-loops
- Reports duplicate edges once
- Applies the first-parent-wins rule for multi-parent nodes
- Builds multiple independent trees
- Detects cyclic groups
- Calculates the longest root-to-leaf depth
- Selects the largest tree using the required tie-breaker
- Includes a responsive frontend and readable tree view
- Enables CORS for cross-origin evaluation

## Tech Stack

- Node.js
- Express
- JavaScript
- HTML and CSS
- Node.js built-in test runner

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in a browser.

## API Usage

Send a POST request to `/bfhl` with a JSON body:

```json
{
  "data": ["A->B", "A->C", "B->D"]
}
```

Example response:

```json
{
  "user_id": "shreshthamaheshwari_20062005",
  "email_id": "shreshtha1483.be23@chitkarauniversity.edu.in",
  "college_roll_number": "2311981483",
  "hierarchies": [
    {
      "root": "A",
      "tree": {
        "A": {
          "B": { "D": {} },
          "C": {}
        }
      },
      "depth": 3
    }
  ],
  "invalid_entries": [],
  "duplicate_edges": [],
  "summary": {
    "total_trees": 1,
    "total_cycles": 0,
    "largest_tree_root": "A"
  }
}
```

## Tests

```bash
npm test
```

The test suite covers the challenge example, invalid entries, duplicates, multi-parent edges, cycles, depth, and the largest-tree tie-breaker.

## Project Structure

```text
.
|-- app.js
|-- public/
|   |-- index.html
|   |-- script.js
|   `-- style.css
|-- src/
|   `-- processGraph.js
`-- test/
    `-- processGraph.test.js
```

## Author

Shreshtha Maheshwari  
Roll Number: 2311981483
