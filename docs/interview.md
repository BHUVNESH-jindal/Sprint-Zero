# SprintZero mock interview

Run `npm run interview` for one random question pair per phase or `npm run interview -- 1.2` to rehearse a specific task. The terminal session records no audio or personal data. Rate yourself after each pair.

Use a timer. Explain each answer aloud before looking at the evaluation notes. Spend 90 seconds on the opening, four minutes drawing the workflow, ten minutes on technical questions and two minutes on trade-offs. Pick one phase per session. Score each answer 0 for missing, 1 for a plausible answer and 2 for an answer supported by a file, test or concrete scenario.

| Task | Interview question | Follow-up |
| --- | --- | --- |
| 0.1 | Trace one click from the editor to a shortlisted revision. | Which writes belong to practice and which belong to review? |
| 1.1 | What was the old completion predicate actually checking? | Why does a date passing validation fail to establish execution? |
| 1.2 | Where do expected answers live during judging? | Which limits protect against infinite loops, and what still shares a process? |
| 1.3 | Why separate attempts from drafts? | How does a later failure affect first completion and latest progress? |
| 2.1 | What handles HTTP after the build? | What breaks if you deploy only dist? |
| 2.2 | Which constraints prevent duplicate submissions? | When must a revision roll back? |
| 2.3 | Which assertion would catch a stale review? | Why test both embedded and native PostgreSQL? |
| 2.4 | How is a reset token invalidated? | Why does the number of trusted proxies matter? |
| 3.1 | Which log entry points to a second defect? | What does a shared scope simplify compared with actual modules? |
| 3.2 | Which failures should consume the retry budget? | Why check call count as well as body? |
| 3.3 | How do you distinguish a good test from a wrong expected fee? | Could a passing suite miss a fifth defect? |
| 3.4 | How does the rubric distinguish identifying a line from explaining it? | Which legitimate answers could exact matching reject? |
| 4.1 | Why show missing evidence separately from zero? | What changes when the student opts out of sharing scores? |
| 4.2 | Which pilot observation would change your design? | What claim would this study be unable to support? |
| 5.1 | Draw the architecture without the README. | Name a shortcut and justify the condition under which you would replace it. |
| 5.2 | Demonstrate a failed attempt, fix and review in two minutes. | Which result can you personally defend and which still needs real evidence? |

## Evaluation notes

Look for the distinction between authenticated identity and verified output, current source and previous progress, and submitted snapshots and private drafts. A strong answer names an observable failure mode. For example, a reviewer who opened version one should be unable to shortlist version two accidentally. Point to the SQL revision predicate and the API test that checks a stale decision.

Acknowledge the limits of structured explanations, public source fixtures and worker isolation. Avoid claiming learning gains without an observed comparison. After a practice session, record one weak answer, revisit the implementation and explain it again without notes.
