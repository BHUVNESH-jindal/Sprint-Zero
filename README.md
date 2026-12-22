# SprintZero

[Open SprintZero](https://sprintzero-labs.onrender.com/) · [Original Railway pilot](https://sprintzero-web-production.up.railway.app/) · [GitHub Actions](https://github.com/BHUVNESH-jindal/Sprint-Zero/actions/workflows/checks.yml)

The redesigned app uses Render and Neon. Free services can sleep between visits. Allow time for the first load. The two deployments have separate accounts and progress. Use sample code and a unique password. Save a single-use recovery code after registration using the student avatar menu or the company's Recovery button. Email delivery is disabled on these deployments.

Visitors can try the checkout demo without an account. Select a replacement line and run the same server checks used by the checkout lab. Demo runs leave progress unchanged. Tap the computer to change its expression. The pause control remembers your motion preference on this device.

![SprintZero public homepage](docs/home.png)

Choose **Start practicing** to open the dashboard. Signed-in users go straight to their workspace. Select the SprintZero logo to revisit the homepage. Use Ctrl+K or Cmd+K in the student workspace to search exercises, the arrows on the city banner to change the featured task and Focus mode to expand the editor. Press Escape inside the editor to move to Run tests.

Can a graduate trace a bad refund across two files, design a test that catches the regression and explain the repair to a reviewer? SprintZero turns these actions into practice tasks and a company review cycle. The hypothesis is that repeated practice with feedback helps students transfer coursework to job tasks. A student pilot is still needed to measure that.

[Two-minute captioned demo](docs/SprintZero.mp4) · [Transcript](docs/transcript.md) · [Architecture walkthrough](docs/flow.md) · [Interview practice](docs/interview.md) · [Student pilot](docs/pilot.md)

![SprintZero practice dashboard](docs/dashboard.png)

## Run locally

Use Node.js 24, npm and Google Chrome for browser tests. In Windows PowerShell use npm.cmd if npm scripts are blocked.

```sh
npm ci
npm run build
npm start
```

Open http://127.0.0.1:4174. The Express server serves the built frontend and the API. Rebuild after frontend changes. `npm run dev` builds and starts in one command. There is no Vite middleware in the server.

With no DATABASE_URL, development uses embedded PostgreSQL via PGlite in `.data/postgres`. Run one process per data folder. With DATABASE_URL, node-postgres uses an external PostgreSQL database. Startup applies numbered SQL migrations in a transaction. The old SQLite file is never opened or modified. This is a fresh schema. Existing SQLite accounts from other installations need a separate reviewed import. Legacy browser scores cannot become verified attempts.

## Try the workflow

1. Choose **For companies**. Register a test company and publish a checkout brief asking for a regression example.
2. In a separate browser profile, choose **Sign in → Create an account → Student**. Use a different email.
3. Open **Industry**, follow the brief to its task, run the broken starter and repair it. Return to Industry, explain the change and review what will be shared.
4. In **Candidates**, review the code and request a concrete improvement. Refresh the student's Industry page. Submit a revision and compare versions as the reviewer. Shortlist the revised work.
5. Open **Progress** as the student. The first successful attempt counts for weekly goals and streaks. Latest results can be lower after a later edit.

## Architecture

```mermaid
flowchart LR
  A[Student or reviewer] -->|HTTPS| B[Caddy]
  B --> C[Express API and dist]
  C --> D[(PostgreSQL)]
  C --> E[Judge and private checks]
  E -->|Inputs without expected answers| F[Disposable Node worker]
  F --> G[QuickJS WebAssembly context per case]
  G -->|Bounded JSON output| E
  C --> H[SMTP password reset]
```

The browser can save preferences and drafts. Only the judge can award account progress. The server runs the submitted code again for a company brief, using the task selected by the brief owner. It stores the decision evidence with the revision. Companies see submissions tied to their own briefs. Guests can practice with server checks but their local history is separate.

## Practice catalog

Six foundational JavaScript labs cover checkout totals, signup validation, inventory filtering, API responses, deduplication and search. The support queue project combines filtering, priority and ordering. Four additional simulations exercise workplace decisions.

| Simulation | Deliverable | How it is checked |
| --- | --- | --- |
| Refund incident | Repair payments.js and ledger.js using incident logs | Public and private orders, discounts and capture limits |
| Shipment API | Await a simulated request and handle transient failures | Returned body and exact number of calls |
| Regression suite | Supply valid input and expected-output pairs | Number of four faulty versions caught |
| Pull request review | Identify line, impact and fix for three defects | Exact causal matches against a private rubric |

![Two-file incident editor](docs/incident.png)

## Evidence and limitations

![Company report with example scores](docs/report.png)

The report uses server records at submission time. Each submission shares its own result. Students can opt in to share their best results from other eligible tasks, including incomplete attempts. Each dimension averages the included per-task percentages. Missing evidence is a dash. Debugging covers checkout, search and refunds. Testing measures mutation detection. Explanation measures the structured line, consequence and repair matches in the stock review. The reviewer evaluates free text. The example scores use scripted fixtures.

The judge uses [QuickJS in WebAssembly](https://github.com/justjake/quickjs-emscripten) with an 8 MiB guest heap, a stack limit, a shared execution deadline and a five-second worker watchdog. The runtime has no host filesystem, network or timer bindings. Async tasks use promises with deterministic fixtures. Production should move the worker into a separately constrained service before high-risk multi-tenant use. Worker threads share a process. Only JSON-compatible outputs up to 4096 characters are supported. Private checks stay out of the browser bundle. Anyone with repository access can read the fixtures. Keep assessment banks outside a public repository for real hiring. A passing result cannot establish authorship or predict job performance.

Other limits include self-declared employer identity, last-write-wins draft saving, process-local rate limiting, manual refresh for other users' changes and a single shared JavaScript scope for the two incident files. Guest code goes to the server for evaluation. Avoid personal data and proprietary code.

## Verification and deployment

```sh
npm run build
npm test
npm run demo
npm run interview
```

Tests use isolated memory databases by default. With DATABASE_URL they create and remove unique test schemas. Use a dedicated test database with schema privileges. Browser tests launch installed Google Chrome. The demo script creates disposable accounts, captures 20 captioned browser scenes and renders the MP4 using FFmpeg. GitHub Actions runs the build and test suite on push and pull request using PostgreSQL 17.

See [deployment instructions](docs/deploy.md) for public HTTPS, secrets, SMTP, backups and release checks. The original Railway pilot is pinned to e301f1b. The Render service uses the codex/verified-sprintzero branch with manual deployments. No real student findings have been collected yet.
