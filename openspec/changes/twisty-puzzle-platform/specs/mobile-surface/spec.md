## ADDED Requirements

### Requirement: Expo app with shared core
The mobile app SHALL use Expo Router for navigation and SHALL import the same puzzle core and catalog as the web app.

#### Scenario: Same catalog on device
- **WHEN** the mobile app opens its puzzle picker
- **THEN** the listed puzzles and identifiers match the web catalog

#### Scenario: Twist on device
- **WHEN** a user drags across a rendered face on a touch screen
- **THEN** the corresponding core move is applied and the rendered state updates

### Requirement: Native-feeling controls
The app SHALL use native platform controls for pickers and sheets where the installed Expo SDK provides them.

#### Scenario: Native picker
- **WHEN** a user opens the puzzle picker on iOS or Android
- **THEN** the platform's native picker or sheet is used rather than a web-style modal

### Requirement: Offline continuity
The app SHALL persist the current puzzle declaration, state, and history locally and SHALL restore them on relaunch without a network request.

#### Scenario: Relaunch restores state
- **WHEN** the app is closed after several moves and relaunched with no network
- **THEN** the same puzzle, state, and history are shown

### Requirement: Shared session deep link
The app SHALL open `share` deep links and restore the referenced session through the API.

#### Scenario: Deep link opens session
- **WHEN** a shared session URL is opened on a device
- **THEN** the referenced puzzle and state are rendered and no local state is overwritten until restore succeeds

#### Scenario: Deep link fails
- **WHEN** a shared session URL references an unknown identifier
- **THEN** an error is shown and the previous local session remains intact
