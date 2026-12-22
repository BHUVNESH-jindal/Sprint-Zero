# SprintZero

SprintZero gives students JavaScript tasks modeled on everyday software work. Open the featured checkout lab, run its broken starter code, compare the failing outputs with the expected totals, and repair the function. Each task includes a brief, a hint, and executable examples.

## Run locally

Use Node.js 24 and npm. From the repository root, run these commands.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. On Windows, use `npm.cmd` if PowerShell blocks npm scripts.

## Try a review cycle

1. Choose **For companies** to create a company account. Select **New brief**, choose a technical task and add a scenario. For example, ask how to verify a checkout fix before a sale.
2. In a separate browser profile or private window, choose **Sign in → Create an account → Student**. Use a different email. Both users must connect to the same server.
3. Open **Industry**, solve the task, and return to the brief. Review the code snapshot, write an explanation and choose **Test & submit**.
4. In **Candidates**, filter by name, task or decision. Review the answer and request changes. The student can refresh Industry, revise the answer and resubmit. Compare versions and shortlist the submission. Closed briefs block new submissions and revisions until reopened.
5. Students can open **Progress** to see their most recent checks, attempts, weekly goal and recommended next task. Use the avatar to change preferences or sign out.

Companies see only their own briefs and submissions, including earlier revisions and the student's display name. Student account emails, private drafts and practice histories are excluded. Changes from another browser appear on refresh or when reopening a view.

## Build and verify

```sh
npm run build
npm test
```

The browser tests require Google Chrome and use Playwright Core with an in-memory database. They cover all seven tasks, draft persistence, timeouts, the review cycle and permissions. Run `npm run preview` to inspect the build. Both Vite modes mount the Node API. Static hosting of `dist/` alone cannot support accounts.

## Scope

- Six labs cover checkout totals, signup validation, inventory filtering, API errors, duplicate signups and search. A support queue project combines filtering, prioritization and pagination limits in one function.
- Students edit synchronous JavaScript functions. Ctrl+Enter or Cmd+Enter runs the checks. Console output appears with the results.
- Guests use localStorage. Signed-in users use a separate SQLite database at `.data/workspace.sqlite` on the server. Guest data stays separate. Goals count first lab completions from Monday onward, and streaks include projects. Avoid editing one account in multiple tabs as the last save replaces the learning record.
- This is a local prototype. The server hashes passwords with scrypt and uses seven-day cookie sessions. Registration does not verify email addresses or employer identity. Use test data. Before public deployment, add identity verification, account recovery, HTTPS, a production server and data retention controls.
- A disposable worker in a sandboxed frame runs submissions with a 3.5 second timeout. The checks are visible and run locally. Treat them as practice feedback. They cannot certify skill or enforce exam integrity. Only run code you trust. Resource-intensive submissions can still affect the browser.

## Extend

Edit `labs.js` to add tasks. Use a stable ID and a starter beginning with a named function declaration. Each test is an array containing an argument list and the expected JSON-compatible result. Add a reference answer to `app.test.js` and update its progress expectation. The dashboard and lab list use the same task data.
