# BFHL Hierarchy API — Chitkara Full Stack Engineering Challenge

A REST API that accepts an array of node strings, processes hierarchical relationships, and returns structured insights. Includes a single-page frontend for interactive exploration.

## Quick Start

```bash
npm install
cp .env.example .env
# Edit .env with your credentials
npm start
```

## Environment Variables

| Variable              | Description                         |
| --------------------- | ----------------------------------- |
| `PORT`                | Server port (default: 3000)         |
| `NODE_ENV`            | Environment mode                    |
| `USER_ID`             | Format: fullname_ddmmyyyy           |
| `OFFICIAL_EMAIL`      | Your college email address          |
| `COLLEGE_ROLL_NUMBER` | Your college roll number            |

## API Endpoint

### POST /bfhl

Accepts `{ "data": ["A->B", "A->C", "B->D"] }` and returns hierarchies, cycle detection, and summary.

**Response example:**

```json
{
  "user_id": "johndoe_17091999",
  "email_id": "john.doe@college.edu",
  "college_roll_number": "21CS1001",
  "hierarchies": [...],
  "invalid_entries": [...],
  "duplicate_edges": [...],
  "summary": { "total_trees": 3, "total_cycles": 1, "largest_tree_root": "A" }
}
```

### GET /health

Returns server health and identity info.
