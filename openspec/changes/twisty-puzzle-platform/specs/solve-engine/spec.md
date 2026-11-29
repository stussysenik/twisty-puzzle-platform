## ADDED Requirements

### Requirement: Typed solve result
The solve engine SHALL return one of three typed outcomes — solved, unsupported, or error — and SHALL NEVER return a fabricated or unverified move sequence.

#### Scenario: Solved result is verified
- **WHEN** the engine returns a solved outcome with a move sequence
- **THEN** replaying that sequence against the submitted state produces a solved puzzle

#### Scenario: Unsupported puzzle reported honestly
- **WHEN** a solve is requested for a puzzle outside the engine's support matrix
- **THEN** the engine returns an unsupported outcome naming the puzzle and no move sequence

#### Scenario: Unsolved input is not misreported
- **WHEN** solve is requested for a state already in the solved configuration
- **THEN** the engine returns an empty verified move sequence

### Requirement: Declared support matrix
The engine SHALL publish the exact puzzle families and sizes it solves, sourced from the same catalog the clients use.

#### Scenario: Matrix matches catalog flags
- **WHEN** the solve support matrix is compared with the catalog solve flags
- **THEN** every entry marked solvable in the catalog is present in the matrix

### Requirement: Bounded solve work
The engine SHALL enforce a time and move-count bound and SHALL return an error outcome when the bound is exceeded.

#### Scenario: Bound exceeded
- **WHEN** a solve exceeds the configured time bound
- **THEN** the engine returns an error outcome with reason `timeout` and no partial move sequence
