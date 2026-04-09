# Design Document: Personal Dashboard

## Overview

A single-page personal dashboard built with vanilla HTML, CSS, and JavaScript. No build tools, no frameworks, no backend. All state lives in `localStorage`. The app is a static site deployable to GitHub Pages.

The four widgets — Greeting, Focus Timer, To-Do List, and Quick Links — are rendered in a single `index.html`. A single `css/style.css` handles all theming (light/dark via a CSS class on `<body>`). A single `js/app.js` contains all logic, organized into widget modules using plain object literals.

---

## Architecture

The app follows a simple **module-per-widget** pattern inside one JS file. There is no virtual DOM, no reactive framework — each widget owns its DOM subtree and updates it directly.

```
index.html
├── css/
│   └── style.css        ← all styles + CSS custom properties for theming
└── js/
    └── app.js           ← all logic: storage, widgets, init
```

### Initialization flow

```mermaid
flowchart TD
    A[DOMContentLoaded] --> B[Storage.load all keys]
    B --> C[Theme.init]
    C --> D[Greeting.init]
    D --> E[Timer.init]
    E --> F[TodoList.init]
    F --> G[Links.init]
    G --> H[Start clock tick interval]
```

### Theme switching

Light/dark mode is implemented with a `data-theme="dark"` attribute on `<body>`. CSS custom properties (`--bg`, `--text`, etc.) are redefined under `[data-theme="dark"]`. No class toggling needed beyond that one attribute.

---

## Components and Interfaces

Each widget is a plain object with an `init()` method and private helpers. They communicate only through the `Storage` module — no direct cross-widget calls.

### Storage module

```js
const Storage = {
  get(key, fallback),       // returns parsed JSON or fallback
  set(key, value),          // JSON.stringify + localStorage.setItem
  isAvailable(),            // feature-detects localStorage
}
```

Keys used:

| Key | Type | Default |
|---|---|---|
| `pd_theme` | `"light" \| "dark"` | `"light"` |
| `pd_name` | `string` | `""` |
| `pd_pomodoro_duration` | `number` (minutes) | `25` |
| `pd_tasks` | `Task[]` | `[]` |
| `pd_links` | `QuickLink[]` | `[]` |

### Greeting widget

```js
const Greeting = {
  init(),          // reads name from storage, starts clock
  setName(name),   // persists name, re-renders greeting text
  _render(),       // updates time, date, greeting string in DOM
  _getGreeting(hour) → string,  // pure: maps hour → greeting phrase
}
```

Clock tick: `setInterval(_render, 1000)`.

### Timer widget

```js
const Timer = {
  init(),                    // loads duration, renders initial state
  start(),                   // begins countdown interval
  stop(),                    // pauses countdown
  reset(),                   // restores to full duration
  setDuration(minutes),      // validates, persists, resets display
  _tick(),                   // decrements remaining, checks 00:00
  _render(),                 // updates MM:SS display + button states
  _notify(),                 // browser Notification or Audio beep
  _formatTime(seconds) → string,  // pure: seconds → "MM:SS"
}
```

State held in closure variables: `remaining` (seconds), `intervalId`, `isRunning`.

### TodoList widget

```js
const TodoList = {
  init(),                    // loads tasks, renders list
  addTask(label),            // validates, appends, persists
  toggleTask(id),            // flips done state, persists
  editTask(id, newLabel),    // validates, updates, persists
  deleteTask(id),            // removes, persists
  _persist(),                // writes tasks array to storage
  _render(),                 // rebuilds task list DOM
  _renderItem(task) → HTMLElement,
}
```

### Links widget

```js
const Links = {
  init(),                    // loads links, renders
  addLink(label, url),       // validates, appends, persists
  deleteLink(id),            // removes, persists
  _persist(),                // writes links array to storage
  _render(),                 // rebuilds links DOM
  _renderItem(link) → HTMLElement,
  _isValidUrl(url) → boolean,  // pure: URL validation
}
```

---

## Data Models

### Task

```js
{
  id: string,        // crypto.randomUUID() or Date.now().toString()
  label: string,     // non-empty task description
  done: boolean,     // completion state
  createdAt: number  // Unix timestamp ms
}
```

### QuickLink

```js
{
  id: string,
  label: string,     // non-empty display name
  url: string,       // valid URL (passes URL constructor check)
  createdAt: number
}
```

### AppState (localStorage keys)

```js
{
  pd_theme: "light" | "dark",
  pd_name: string,
  pd_pomodoro_duration: number,   // 1–120 inclusive
  pd_tasks: Task[],
  pd_links: QuickLink[]
}
```

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Greeting phrase covers all hours

*For any* integer hour in [0, 23], `_getGreeting(hour)` SHALL return exactly one of "Good morning", "Good afternoon", "Good evening", or "Good night" — never an empty string or an unrecognized value.

**Validates: Requirements 1.3, 1.4, 1.5, 1.6**

---

### Property 2: Greeting with name format

*For any* non-empty string `name`, the rendered greeting text SHALL contain the name and end with "!". For an empty string, the greeting SHALL NOT contain "!" appended to a name.

**Validates: Requirements 2.2, 2.3**

---

### Property 3: Name persistence round-trip

*For any* non-empty string `name`, saving it via `Storage.set("pd_name", name)` then reading it back via `Storage.get("pd_name", "")` SHALL return the original string unchanged.

**Validates: Requirements 2.4, 2.5**

---

### Property 4: Timer format correctness

*For any* integer `seconds` in [0, 7199] (0 to 119:59), `_formatTime(seconds)` SHALL return a string matching the pattern `MM:SS` where MM and SS are zero-padded and SS is always in [00, 59].

**Validates: Requirements 3.1**

---

### Property 5: Pomodoro duration validation

*For any* integer input, `setDuration` SHALL accept it if and only if it is in [1, 120]. Values outside this range SHALL be rejected with a validation error and leave the stored duration unchanged.

**Validates: Requirements 4.1, 4.6**

---

### Property 6: Pomodoro duration persistence round-trip

*For any* valid duration `d` in [1, 120], saving it to storage then reloading SHALL restore the timer display to `d` minutes exactly.

**Validates: Requirements 4.2, 4.3, 4.4**

---

### Property 7: Task addition grows the list

*For any* task list and any non-empty label string, calling `addTask(label)` SHALL increase the task count by exactly 1 and the new task SHALL appear in the persisted list.

**Validates: Requirements 5.2, 5.8**

---

### Property 8: Empty/whitespace task rejection

*For any* string composed entirely of whitespace (including the empty string), `addTask` SHALL reject it and leave the task list unchanged.

**Validates: Requirements 5.3**

---

### Property 9: Task persistence round-trip

*For any* sequence of add/toggle/edit/delete operations on the task list, `_persist()` followed by `Storage.get("pd_tasks", [])` SHALL return a list equal to the in-memory task array.

**Validates: Requirements 5.6, 5.7, 5.8, 5.9**

---

### Property 10: URL validation correctness

*For any* string `url`, `_isValidUrl(url)` SHALL return `true` if and only if the string is parseable by the `URL` constructor with no thrown exception.

**Validates: Requirements 6.2, 6.3**

---

### Property 11: Quick link persistence round-trip

*For any* sequence of add/delete operations on the links list, `_persist()` followed by `Storage.get("pd_links", [])` SHALL return a list equal to the in-memory links array.

**Validates: Requirements 6.6, 6.7**

---

### Property 12: Theme persistence round-trip

*For any* theme value `"light"` or `"dark"`, saving it to storage then reloading SHALL apply that exact theme to `<body>` before any content renders.

**Validates: Requirements 7.3, 7.4**

---

## Error Handling

| Scenario | Behavior |
|---|---|
| `localStorage` unavailable | `Storage.isAvailable()` returns false; banner shown; all writes are no-ops |
| Empty task label submitted | Inline validation message shown; task not added |
| Empty/invalid link submitted | Inline validation message shown; link not added |
| Pomodoro duration out of range | Inline validation error; stored value unchanged |
| Timer reaches 00:00 | Auto-stop; browser Notification if permission granted, else `<audio>` beep fallback |
| `Notification` API unavailable | Silent fallback to audio beep |
| Malformed JSON in localStorage | `Storage.get` catches parse errors and returns the fallback value |

---

## Testing Strategy

This feature is a pure-logic, in-browser app with no external services. Property-based testing applies to the pure functions (greeting logic, time formatting, validation, persistence round-trips). UI interaction tests use example-based unit tests.

**Library**: [fast-check](https://github.com/dubzzz/fast-check) (JavaScript PBT library, runs in browser or Node via a test harness).

**Unit tests** (example-based):
- Timer start/stop/reset state transitions
- Task toggle flips `done` and updates DOM class
- Quick link button opens correct URL in new tab
- Theme toggle switches `data-theme` attribute
- `localStorage` unavailable banner is shown

**Property tests** (minimum 100 iterations each):
- Each property in the Correctness Properties section above gets one property-based test
- Tag format: `// Feature: personal-dashboard, Property N: <property text>`

**Test configuration**:
- Run with `fast-check` configured to `numRuns: 100` minimum
- Pure functions (formatTime, getGreeting, isValidUrl) are tested in isolation
- Storage round-trips use a mock `localStorage` (simple in-memory Map)
- No real browser APIs required for unit/property tests
