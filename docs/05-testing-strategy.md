# Testing Strategy & Evidence

## Approach

| Level | Tool | Scope |
| --- | --- | --- |
| Unit | Vitest | `OfflineNluEngine`, `OfflineNluService`, stub/resilient AI |
| Integration | Vitest | `DialogueManager` + `SessionStore` with temp directories |
| API / manual | curl / browser | `/api/health`, `/api/chat`, `/api/sessions` |
| UAT | Scripted scenarios below | Checks a marker / customer would care about |

## How to run automated tests

```bash
npm test
```

## Unit & integration coverage (implemented)

- Greeting / balance / outage / fallback / agent intent classification  
- Account & postcode entity extraction  
- Demo account lookup for every seeded id, including overdue, fault, suspended, closed, and multi-service (FR11)
- Not-found id `CC-99999999` (FR12) and malformed ids (FR14)
- Session remembers the account and `End chat` clears it (FR13)
- `POST /api/accounts/lookup` returns 200, 404, and 400  
- External LLM stub fails closed; resilient service falls back to offline NLU  
- Multi-turn persistence  
- Concurrent turns on one session remain ordered (5 messages after two parallel sends)

## User acceptance test scripts

| UAT | Steps | Expected |
| --- | --- | --- |
| UAT-1 Welcome | Open home page | Clara greets; quick replies visible |
| UAT-2 Balance | Send “balance for CC-10482931” | Shows Alex Morgan / Everyday 50 / data remaining |
| UAT-3 Outage | Send “outage at M1 1AE” | Mentions Manchester congestion |
| UAT-4 Escalation | Send “speak to a human” | Escalation copy; ops flags session |
| UAT-5 Fallback | Send nonsense | Fallback + help suggestions |
| UAT-6 Mobile | Resize to ~390px width | Chat usable; no horizontal page scroll |
| UAT-7 Account lookup | Follow the script below | Found, follow-up, not-found, invalid, and end-chat all match |

## Demo account lookup acceptance script

This is the live demo path for FR11-FR14. Requirement ids are in the step column. Screenshots from the run are linked under the table.

| Step | User input | Expected Clara response | Pass/Fail |
| --- | --- | --- | --- |
| 1. Open the app | Open http://localhost:3847 | Clara greets. Quick replies include Check my account | Pass |
| 2. FR11 ask for the account | Check my account | Asks for an account number and mentions CC-10482931 | Pass |
| 3. FR11 messy active account | my account is cc 1048-2931 thanks | Alex Morgan, Everyday 50, 31.4 GB, status Active | Pass |
| 4. FR13 follow-up | What's my balance? | Same Alex Morgan balance, without asking for the number again | Pass |
| 5. FR11 overdue | CC-31827465 | Samira Cole and an overdue balance | Pass |
| 6. FR11 open fault | CC-42716580 | Elliot Fraser and open ticket TCK-3188 | Pass |
| 7. FR11 suspended | CC-53091827 | Noah Bennett and Suspended | Pass |
| 8. FR11 closed | CC-64102739 | Harper Singh and Closed | Pass |
| 9. FR11 several services | CC-20918344 | Jordan Patel, Fibre 500, and Handset finance | Pass |
| 10. FR12 not found | CC-99999999 | Says the account could not be found | Pass |
| 11. FR14 invalid | my account is CC-1001 thanks | Says it does not look like a ClearCall account number. They look like CC-12345678 | Pass |
| 12. FR13 end chat | End chat | Thanks for contacting ClearCall | Pass |
| 13. FR13 balance after end | What's my balance? | Asks for an account number again. Does not repeat Alex Morgan | Pass |

Screenshots: [found account](./images/account-found.png), [not found](./images/account-not-found.png), [invalid input](./images/account-invalid.png).

## Evaluation against NFRs

See [06-evaluation-reflection.md](./06-evaluation-reflection.md).
