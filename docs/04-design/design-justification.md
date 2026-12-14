# Why we designed it this way

| Concern | What we chose | Why |
| --- | --- | --- |
| Usability | Chat UI + quick reply buttons + confidence tags | Less typing; markers can see what intent fired |
| Maintainability | OOP modules + `IAiService` | Easier to add intents or swap the “brain” later |
| Scalability | Queue per session + HTTP APIs | Stops two messages in the same chat overwriting each other |
| Security | Zod checks, length limit, demo accounts only | Safer for a coursework demo; nothing secret in the repo |
| Performance | Offline keyword NLU + memory cache | Fast replies with no internet dependency in the demo |
| AI integration | Offline NLU first; external stub unused | Covers the brief’s AI/API point without needing a live LLM |
| Account lookup | `AccountService` behind `AccountRepository` | Chat code never reads the ledger. A database can replace the in-memory repository later. The service is async and unit tested on its own |

## Why account lookup is a separate service

Clara calls `AccountService` instead of opening the demo file itself. That keeps the chat flow stable if the ledger later becomes a real database, and it means the parser, the found / not-found / invalid results, and the timeout can be tested without starting the UI. The lookup is async, even though this demo reads local data, because a real network or database call would be async too. The records in `src/lib/accounts/demo-accounts.ts` are synthetic. There are no real names, numbers, or addresses, which is what we cite for GDPR and security: the repo does not hold live personal data.

## Limitations

- The ledger is static demo data, not a customer database. It cannot take payments or update a ticket.
- Clara shows account details as soon as the number matches. There is no login or one-time code first.
- A real system would verify the caller (account login or a one-time code to the number on the account) before returning a balance, tickets, or contract date.

## Coding standards we followed

- TypeScript with strict checking  
- ESLint (Next.js defaults)  
- Clear class names (`DialogueManager`, `OfflineNluEngine`, etc.)  
- Shared error types under `ChatbotError`
