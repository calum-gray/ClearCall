# Class Diagram

```mermaid
classDiagram
  class IAiService {
    <<interface>>
    +meta AiServiceMeta
    +generateReply(message, context) Promise~AiReply~
  }
  class OfflineNluService {
    -nlu OfflineNluEngine
    +generateReply()
  }
  class ExternalLlmStubService {
    +generateReply()
  }
  class ResilientAiService {
    -primary IAiService
    -fallback IAiService
    +generateReply()
  }
  class OfflineNluEngine {
    -confidenceThreshold number
    +classify(utterance) NluResult
    +extractEntities(utterance) ExtractedEntities
  }
  class DialogueManager {
    -ai IAiService
    -store SessionStore
    -queue SessionQueue
    +startSession()
    +handleMessage(sessionId, message)
  }
  class SessionStore {
    -cache Map
    -writeChain Promise
    +create()
    +get(id)
    +appendMessage()
  }
  class ChatbotLogger {
    +info()
    +warn()
    +error()
  }
  class AccountRepository {
    <<interface>>
    +findById(accountId) Promise~DemoAccount~
  }
  class InMemoryAccountRepository {
    +findById(accountId) Promise~DemoAccount~
  }
  class AccountService {
    -repository AccountRepository
    -timeoutMs number
    +findAccount(raw) Promise~AccountLookupResult~
    +describeAccount(account) string
  }
  class DemoAccount {
    +accountId string
    +name string
    +status string
    +balanceGbp number
    +plan string
    +services AccountServiceLine[]
    +openTickets AccountTicket[]
    +contractEnd string
  }

  IAiService <|.. OfflineNluService
  IAiService <|.. ExternalLlmStubService
  IAiService <|.. ResilientAiService
  ResilientAiService --> IAiService
  OfflineNluService --> OfflineNluEngine
  OfflineNluService --> AccountService
  AccountRepository <|.. InMemoryAccountRepository
  AccountService --> AccountRepository
  AccountService --> DemoAccount
  DialogueManager --> IAiService
  DialogueManager --> SessionStore
  DialogueManager --> ChatbotLogger
```
