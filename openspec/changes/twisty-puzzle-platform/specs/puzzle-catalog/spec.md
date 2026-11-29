## ADDED Requirements

### Requirement: Single catalog source
The system SHALL maintain one puzzle catalog consumed by the web app, the mobile app, and the API, with no per-client list of puzzles.

#### Scenario: Identical catalog on every client
- **WHEN** the catalog is requested from the web bundle, the mobile bundle, and the API
- **THEN** all three return the same puzzle identifiers and declarations

### Requirement: Stable puzzle identifiers
Each catalog entry SHALL have a stable kebab-case identifier that does not change when display names or implementation details change.

#### Scenario: Identifier survives rename
- **WHEN** a puzzle's display name is changed in the catalog
- **THEN** its identifier and previously shared session links remain valid

### Requirement: Declared capabilities per entry
Each catalog entry SHALL declare its size range, move notation, and solve support flag.

#### Scenario: Unsupported solve surfaced before request
- **WHEN** a client reads a catalog entry whose solve support flag is false
- **THEN** the solve action is presented as unavailable and no solve request is sent

#### Scenario: Size range enforced
- **WHEN** a client requests a puzzle size outside the declared range
- **THEN** the core rejects the declaration with a typed error
