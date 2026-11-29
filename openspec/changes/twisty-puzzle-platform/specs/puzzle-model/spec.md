## ADDED Requirements

### Requirement: Geometry-declared puzzle definition
The core SHALL derive stickers, faces, and legal moves from a puzzle declaration of family and size, and SHALL NOT hard-code a separate state model per puzzle.

#### Scenario: Cube family declaration
- **WHEN** a cube puzzle is declared with size N where N is an integer greater than or equal to 2
- **THEN** the core exposes 6 faces and exactly 6 × N² stickers

#### Scenario: Cuboid family declaration
- **WHEN** a cuboid puzzle is declared with side lengths a, b, c each at least 2
- **THEN** the core exposes exactly 2 × (a×b + b×c + c×a) stickers

#### Scenario: Non-cubic family declaration
- **WHEN** a megaminx, pyraminx, or skewb puzzle is declared
- **THEN** the core exposes face count and sticker count produced by that family's generator

### Requirement: Reversible deterministic moves
The core SHALL apply a move as a permutation over sticker indices, and applying a move followed by its inverse SHALL restore the prior state exactly.

#### Scenario: Inverse restores state
- **WHEN** a move is applied to a state and its inverse is then applied
- **THEN** the resulting state is byte-identical to the original state

#### Scenario: Replay is deterministic
- **WHEN** the same sequence of moves is applied twice from the same starting state
- **THEN** both resulting states are identical

#### Scenario: Illegal move is rejected
- **WHEN** a move name not present in the puzzle's move set is applied
- **THEN** the core returns a typed error and the state is unchanged

### Requirement: Seeded scramble generation
The core SHALL produce a reproducible move sequence from a seed without adjacent moves on the same face.

#### Scenario: Reproducible scramble
- **WHEN** two scrambles are generated with the same puzzle, length, and seed
- **THEN** both return the same move sequence

#### Scenario: No adjacent same-face moves
- **WHEN** a scramble of length greater than one is generated
- **THEN** no two consecutive moves share the same face identifier

### Requirement: Portable state serialization
The core SHALL serialize a state into a versioned, human-transportable string and SHALL reject strings that do not match the declared version and puzzle.

#### Scenario: Round trip
- **WHEN** a state is serialized and the resulting string is deserialized against the same puzzle declaration
- **THEN** the restored state equals the original state

#### Scenario: Tampered payload rejected
- **WHEN** a serialized string is altered so its checksum no longer matches
- **THEN** deserialization returns a typed validation error

#### Scenario: Wrong declaration rejected
- **WHEN** a state serialized for one puzzle is deserialized against a different puzzle declaration
- **THEN** deserialization returns a typed mismatch error

### Requirement: Size changes invalidate state
The core SHALL bind a state to its puzzle declaration so that changing size or family cannot silently reuse an incompatible state.

#### Scenario: Re-declaration invalidates state
- **WHEN** a session moves from a 4×4 cube to a 5×5 cube while retaining the old state
- **THEN** the core returns a typed mismatch error instead of rendering the old state on the new puzzle
