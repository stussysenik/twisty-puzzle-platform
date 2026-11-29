## ADDED Requirements

### Requirement: Create a shareable session
The Hono API SHALL accept a validated puzzle declaration, serialized state, and move history, and SHALL return an identifier that restores them.

#### Scenario: Successful create
- **WHEN** a valid session payload is posted to the sessions endpoint
- **THEN** the API returns an identifier and a share URL that resolves to the same state

#### Scenario: Invalid payload rejected
- **WHEN** a session payload contains an unknown puzzle identifier or malformed state string
- **THEN** the API returns a typed 400 error and stores nothing

### Requirement: Restore a session across surfaces
The API SHALL return the stored declaration, state, and history to any client presenting a known identifier.

#### Scenario: Web creates, mobile restores
- **WHEN** a session identifier created by the web app is opened by the mobile app
- **THEN** the mobile app renders the same puzzle, state, and move history

#### Scenario: Unknown identifier
- **WHEN** a client requests an identifier that does not exist
- **THEN** the API returns a typed 404 error with no partial state

### Requirement: Bounded session storage
Session storage SHALL have a declared capacity and an explicit eviction policy.

#### Scenario: Capacity reached
- **WHEN** storage capacity is reached and a new session is created
- **THEN** the oldest session is evicted and the new session is stored
