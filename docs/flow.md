# From Run tests to Shortlisted

Trace a signed-in student who is responding to a checkout brief. The company has already used POST /api/publish. The browser sends a session cookie on API calls. A user ID in a request must match that session.

```mermaid
sequenceDiagram
  participant S as Student
  participant A as Express
  participant J as Judge
  participant D as PostgreSQL
  participant C as Company
  S->>A: POST /api/run with task and source
  A->>J: Evaluate public and private inputs
  J-->>A: Matched outputs and score
  A->>D: Append attempt and read aggregate progress
  A-->>S: Score and public example results
  S->>A: POST /api/submit with brief, source and explanation
  A->>D: Resolve open brief and task
  A->>J: Check submitted source again
  A->>D: Lock brief and save pending submission with report
  C->>A: POST /api/board
  A-->>C: Owned briefs and their submissions
  C->>A: POST /api/review requesting changes
  S->>A: POST /api/board to see feedback
  S->>A: POST /api/submit with revision
  A->>J: Recheck code
  A->>D: Archive old version and update current submission atomically
  C->>A: POST /api/review with new revision and Shortlisted
  A->>D: Update only if owner and revision match
  C->>A: POST /api/board to filter shortlist
```

## Reading map

| File | Responsibility |
| --- | --- |
| index.html, public/, style.css, industry.css | Shell, illustrations, responsive presentation |
| home.js, home.css, arcade.js | Public landing page, interactive checkout preview and motion controls. The demo uses /api/preview and never awards account progress. |
| main.js | Navigation, editor tabs, draft saving, run handler and progress views |
| labs.js | Task metadata, instructions, starters and public examples |
| industry.js | API requests, account dialogs, company and student boards, evidence and revisions |
| server.js | Express wiring, JSON limits, origin checks, error handling, health and static files |
| api/shared.js | Input schemas and role checks |
| api/accounts.js | Password derivation, sessions, logout, recovery and identity |
| api/judge.js | Private fixtures, comparison, mutation and review scoring, concurrency and deadlines |
| api/sandbox.js | Disposable worker, per-case VM, request fixture and output serialization |
| api/practice.js | Guest previews, attempts, save allowlist, progress and report calculation |
| api/industry.js | Ownership, briefs, submissions, revisions, review and board visibility |
| api/database.js, migrations/ | Database adapters, transactions and schema changes |
| api.test.js, app.test.js | API integrity checks, recovery, sandbox limits and browser workflows |
| scripts/demo.js | Reproducible walkthrough with disposable accounts |
| package.json, package-lock.json | Commands and dependency versions |
| Dockerfile, compose.yaml, Caddyfile, .github/workflows/checks.yml | Image, service configuration, TLS proxy and automation |

## The important distinction

The original commit b229427 recorded browser-reported completion dates. The offline regression fixture in api.test.js shows how a positive date could satisfy that old rule despite an empty attempt list. Today's save schema accepts name, goal and drafts. The attempts table determines completion. A submission uses the current source even if the student passed earlier with different code.

Users own sessions and reset tokens. Students own attempts. Companies own briefs. A unique student and brief pair has one current submission. Versions store previous source, reasoning, feedback and skill snapshots. The company review checks ownership and revision so an old review cannot silently mark a new answer shortlisted.

## Closed-book check

Draw the sequence with no notes, then explain what happens after a failed private check, a concurrent revision, a closed brief and a password reset. Compare your drawing with the sequence and name the file that owns each decision.
