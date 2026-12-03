# Sequence Diagram — Chat Turn

```mermaid
sequenceDiagram
  participant UI as ChatPanel
  participant API as POST_/api/chat
  participant DM as DialogueManager
  participant Q as SessionQueue
  participant AI as ResilientAiService
  participant NLU as OfflineNluService
  participant Store as SessionStore

  UI->>API: JSON message + sessionId
  API->>DM: handleMessage()
  DM->>Q: enqueue(sessionId)
  Q->>Store: append user message
  Q->>AI: generateReply()
  AI->>NLU: classify + compose
  NLU-->>AI: AiReply
  AI-->>Q: AiReply
  Q->>Store: append assistant + context
  Q-->>DM: ChatResponse
  DM-->>API: ChatResponse
  API-->>UI: JSON reply
```

# Sequence Diagram — Account Lookup

```mermaid
sequenceDiagram
  participant User
  participant ChatPanel
  participant ChatApi as POST_/api/chat
  participant Dialogue as DialogueManager
  participant Nlu as OfflineNluService
  participant Accounts as AccountService
  participant Repo as InMemoryAccountRepository
  participant Session as SessionStore

  User->>ChatPanel: my account is CC-10482931 thanks
  ChatPanel->>ChatApi: POST /api/chat
  ChatApi->>Dialogue: handleMessage
  Dialogue->>Nlu: generateReply
  Nlu->>Accounts: findAccount
  Accounts->>Repo: findById CC-10482931
  Repo-->>Accounts: DemoAccount
  Accounts-->>Nlu: found
  Nlu-->>Dialogue: reply plus sessionAccount
  Dialogue->>Session: save accountNumber and customerName
  Dialogue-->>ChatPanel: Clara reply
```
