## ADDED Requirements

### Requirement: Interactive three.js surface
The web app SHALL render the selected catalog puzzle with three.js and SHALL map pointer drag gestures to legal core moves.

#### Scenario: Drag twists a face
- **WHEN** a user drags across a rendered face
- **THEN** the corresponding core move is applied and the rendered state updates

#### Scenario: Any catalog puzzle renders
- **WHEN** a user selects any catalog entry and valid size
- **THEN** the canvas renders that puzzle without a special-case code path in the view

### Requirement: Real-state controls
Undo, redo, scramble, reset, and share controls SHALL operate on the same core state that the canvas renders.

#### Scenario: Undo after drag
- **WHEN** a user drags a face and then chooses undo
- **THEN** the canvas returns to the pre-drag state and the history shortens by one move

#### Scenario: Reset returns to factory
- **WHEN** a user chooses reset
- **THEN** the puzzle returns to its solved state and history is cleared

### Requirement: Honest interface states
The surface SHALL show loading, empty, and error states that reflect actual system state, and SHALL NOT display success for an operation that has not completed.

#### Scenario: Solve unsupported
- **WHEN** a user requests a solve for an unsupported puzzle
- **THEN** the interface shows the unsupported reason and no solution animation

#### Scenario: Failed session load
- **WHEN** a shared session cannot be loaded
- **THEN** the interface shows the error and leaves the current puzzle state intact

### Requirement: Labeled controls
Every icon control SHALL carry a visible noun or command label.

#### Scenario: Icon has noun
- **WHEN** the undo control is rendered
- **THEN** a visible text label naming the command is rendered with it
