# 15-minute presentation plan (±1)

Everyone should speak. Demo from the Canvas zip only — no fixing bugs on the day.

| Mins | Section | Talk about | Notes |
| --- | --- | --- | --- |
| 0–2 | Company + problem | Who ClearCall is; why queues are bad | Keep it non-technical |
| 2–5 | Requirements + design | Show a couple of diagrams; why offline NLU | Point at `docs/04-design` |
| 5–10 | Live demo | Account lookup → outage → escalate → Ops page | See checklist below |
| 10–13 | Build + tests | OOP, APIs, storage, Vitest | Show `npm test` if useful |
| 13–15 | What worked / didn’t + Q&A | Limits and what we’d do next | Honest is fine |

## Demo checklist

1. `npm install && npm run dev`  
2. Home page loads — ClearCall + Clara  
3. Choose **Check my account**, then send `my account is cc 1048-2931 thanks` (Alex Morgan, active)
4. Ask `What's my balance?` without repeating the number
5. Show one other scenario if there is time: `CC-31827465` overdue, `CC-42716580` open fault, `CC-53091827` suspended, `CC-64102739` closed, or `CC-20918344` mobile plus broadband
6. Send `CC-99999999` (not found) and `my account is CC-1001 thanks` (invalid format)
7. Choose **End chat**, then ask for the balance again. Clara should ask for the number
8. Ask about outage at `M1 1AE`
9. Ask to speak to an agent, then open **Ops** and show Escalated
10. Optional: show tests passing on another screen  

## Audience tip

For non-technical people: problem, demo, benefit.  
For technical people: how NLU works, the session queue, tests.
