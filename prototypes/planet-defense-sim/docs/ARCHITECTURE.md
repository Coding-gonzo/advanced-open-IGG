# Architecture

The prototype is client-only so its combat loop can be tuned quickly. Domain
state and deterministic update functions live in `src/sim`; Canvas rendering is
in `src/render`; browser input and UI composition stay in `src/main.ts`.

```mermaid
flowchart LR
    INPUT[Pointer and keyboard input] --> COMMANDS[Simulation commands]
    COMMANDS --> SIM[Fixed-step simulation]
    DATA[Unit definitions] --> SIM
    SIM --> STATE[World state]
    STATE --> RENDER[Canvas renderer]
    STATE --> HUD[DOM HUD]
```

The browser currently owns authoritative state. A later multiplayer milestone
can move `src/sim` behind a server command boundary without coupling it to DOM or
Canvas APIs.
