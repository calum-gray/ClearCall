# Clara — ClearCall Customer Service Chatbot

Group project for **MK6004 Advanced Programming** (Assignment 1).

**Repository:** [calum-gray/ClearCall: A collaborative Uni Project on the creation of an AI Chatbot assistant](https://github.com/calum-gray/ClearCall)

We built a customer service chatbot for a made-up UK telecom company, **ClearCall Communications**. The bot is called **Clara**. It can help with common support questions like balances, bills, outages, roaming, SIM swaps, plan changes, and store finding.

Clara does **not** call ChatGPT or any other paid AI API. It uses our own offline intent matching (keywords + examples + simple entity extraction). There is an `IAiService` interface in the code so we could plug in a real AI provider later if we wanted to — for the demo we keep it offline so it always runs from the Canvas zip.

## Run it

```bash
npm install
npm run dev
```
### If you encounter a problem with the intial npm install
You will most likely need to update your node types, to do that run:
`npm install -D @types/node@^22`

Then open **http://localhost:3847**.

```bash
npm test       # unit + integration tests
npm run build  # production build
npm run gitlog # creates git-log.txt for the Canvas zip
```

### Demo accounts (for the presentation)

These records are synthetic test data in `src/lib/accounts/demo-accounts.ts`. They are not real customers.

| Account | What it shows |
| --- | --- |
| `CC-10482931` | Alex Morgan. Active Everyday 50 mobile. Healthy balance |
| `CC-31827465` | Samira Cole. Overdue balance |
| `CC-42716580` | Elliot Fraser. Open broadband fault ticket |
| `CC-53091827` | Noah Bennett. Suspended account |
| `CC-64102739` | Harper Singh. Closed account |
| `CC-20918344` | Jordan Patel. Mobile, broadband, and handset finance |
| `CC-99999999` | Not in the ledger. Use this for the not-found reply |
| Postcode `M1 1AE` | Sample outage in Manchester |

A short number such as `CC-1001` is rejected. ClearCall account numbers look like `CC-12345678`.

## Folder layout

| Path | What it is |
| --- | --- |
| `src/app` | Pages and API routes (Next.js) |
| `src/lib/chatbot` | Main chatbot logic (NLU, dialogue, storage) |
| `src/lib/accounts` | Demo account types, ledger, and `AccountService` |
| `src/components/chat` | Chat UI |
| `docs/` | Write-up: requirements, design diagrams, testing, poster notes, etc. |
| `data/sessions/` | Saved chat sessions at runtime (not committed) |

## How this maps to the brief

| Brief ask | Where we did it |
| --- | --- |
| GUI | React chat page + Ops page |
| OOP | Classes in `src/lib/chatbot` |
| Async / concurrency | async handlers + per-session queue |
| Networking | `/api/chat`, `/api/accounts/lookup`, `/api/sessions`, `/api/health` |
| Data storage | JSON files via `SessionStore` |
| Error handling | Validation + custom errors + fallback replies |
| AI integration | Offline NLU behind `IAiService` (external stub exists but unused) |
| Tools | Git, npm, Vitest, ESLint, logging |

## Licence

Coursework only — for our module assessment.
