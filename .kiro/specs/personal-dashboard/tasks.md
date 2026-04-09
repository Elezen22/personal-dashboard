# Implementation Plan: Personal Dashboard

## Overview

Implement a vanilla HTML/CSS/JS personal dashboard as a static site. Tasks follow the initialization order from the design: project scaffold → storage → greeting → timer → to-do list → quick links → theme → wiring.

## Tasks

- [x] 1. Scaffold project structure and HTML skeleton
  - Create `index.html` with semantic sections for each widget (greeting, timer, todo, links)
  - Create `css/style.css` with CSS custom properties for light/dark theming (`--bg`, `--text`, etc.)
  - Create `js/app.js` with empty module stubs (`Storage`, `Greeting`, `Timer`, `TodoList`, `Links`) and a `DOMContentLoaded` init block
  - _Requirements: 9.2, 9.3_

- [x] 2. Implement the Storage module
  - [x] 2.1 Implement `Storage.isAvailable()`, `Storage.get(key, fallback)`, and `Storage.set(key, value)`
    - `isAvailable` feature-detects `localStorage` with a try/catch probe write
    - `get` wraps `JSON.parse` in try/catch and returns `fallback` on any error
    - `set` is a no-op when `isAvailable()` is false
    - _Requirements: 8.1, 8.3_

  - [ ]* 2.2 Write property test for name persistence round-trip
    - **Property 3: Name persistence round-trip**
    - **Validates: Requirements 2.4, 2.5**

  - [ ]* 2.3 Write unit test for localStorage unavailable banner
    - Simulate unavailable storage; assert warning banner is shown and writes are no-ops
    - _Requirements: 8.3_

- [x] 3. Implement the Greeting widget
  - [x] 3.1 Implement `Greeting._getGreeting(hour)` and `Greeting._render()`
    - Map hour ranges to greeting phrases per requirements 1.3–1.6
    - `_render` updates time (HH:MM), date (human-readable), and greeting string in DOM
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6_

  - [ ]* 3.2 Write property test for greeting phrase coverage
    - **Property 1: Greeting phrase covers all hours**
    - **Validates: Requirements 1.3, 1.4, 1.5, 1.6**

  - [x] 3.3 Implement `Greeting.setName(name)` and `Greeting.init()`
    - `init` reads `pd_name` from storage, starts `setInterval(_render, 1000)`
    - `setName` persists to `pd_name`, re-renders greeting in "[greeting], [name]!" format
    - Show greeting without name suffix when name is empty
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

  - [ ]* 3.4 Write property test for greeting with name format
    - **Property 2: Greeting with name format**
    - **Validates: Requirements 2.2, 2.3**

- [x] 4. Implement the Timer widget
  - [x] 4.1 Implement `Timer._formatTime(seconds)` and `Timer._render()`
    - `_formatTime` converts integer seconds to zero-padded "MM:SS"
    - `_render` updates the display and toggles start/stop/reset button disabled states per requirements 3.6, 3.7
    - _Requirements: 3.1, 3.6, 3.7_

  - [ ]* 4.2 Write property test for timer format correctness
    - **Property 4: Timer format correctness**
    - **Validates: Requirements 3.1**

  - [x] 4.3 Implement `Timer.start()`, `Timer.stop()`, `Timer.reset()`, and `Timer._tick()`
    - `_tick` decrements `remaining`; at 00:00 calls `_notify()` and stops
    - `_notify` requests `Notification` permission and falls back to `<audio>` beep
    - _Requirements: 3.2, 3.3, 3.4, 3.5_

  - [x] 4.4 Implement `Timer.setDuration(minutes)` and `Timer.init()`
    - Validate input is integer in [1, 120]; show inline error and reject otherwise
    - Persist valid value to `pd_pomodoro_duration`; default to 25 if not saved
    - `init` loads saved duration, renders initial state
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_

  - [ ]* 4.5 Write property test for Pomodoro duration validation
    - **Property 5: Pomodoro duration validation**
    - **Validates: Requirements 4.1, 4.6**

  - [ ]* 4.6 Write property test for Pomodoro duration persistence round-trip
    - **Property 6: Pomodoro duration persistence round-trip**
    - **Validates: Requirements 4.2, 4.3, 4.4**

- [x] 5. Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Implement the TodoList widget
  - [x] 6.1 Implement `TodoList._renderItem(task)`, `TodoList._render()`, and `TodoList._persist()`
    - Each item renders label, complete toggle, inline edit control, and delete button
    - `_persist` writes the full tasks array to `pd_tasks`
    - _Requirements: 5.4, 5.5, 5.8, 5.9_

  - [x] 6.2 Implement `TodoList.addTask(label)`, `TodoList.toggleTask(id)`, `TodoList.editTask(id, newLabel)`, `TodoList.deleteTask(id)`, and `TodoList.init()`
    - `addTask` rejects empty/whitespace labels with an inline validation message
    - `editTask` validates non-empty label before updating
    - `init` loads `pd_tasks` from storage and renders
    - _Requirements: 5.1, 5.2, 5.3, 5.6, 5.7, 5.8, 5.9_

  - [ ]* 6.3 Write property test for task addition grows the list
    - **Property 7: Task addition grows the list**
    - **Validates: Requirements 5.2, 5.8**

  - [ ]* 6.4 Write property test for empty/whitespace task rejection
    - **Property 8: Empty/whitespace task rejection**
    - **Validates: Requirements 5.3**

  - [ ]* 6.5 Write property test for task persistence round-trip
    - **Property 9: Task persistence round-trip**
    - **Validates: Requirements 5.6, 5.7, 5.8, 5.9**

- [x] 7. Implement the Links widget
  - [x] 7.1 Implement `Links._isValidUrl(url)`, `Links._renderItem(link)`, `Links._render()`, and `Links._persist()`
    - `_isValidUrl` uses the `URL` constructor in a try/catch
    - Each item renders as a button that opens the URL in a new tab, plus a delete control
    - _Requirements: 6.2, 6.3, 6.4, 6.5, 6.6, 6.7_

  - [x] 7.2 Implement `Links.addLink(label, url)`, `Links.deleteLink(id)`, and `Links.init()`
    - `addLink` rejects empty label or invalid URL with an inline validation error
    - `init` loads `pd_links` from storage and renders
    - _Requirements: 6.1, 6.2, 6.3, 6.5, 6.6, 6.7_

  - [ ]* 7.3 Write property test for URL validation correctness
    - **Property 10: URL validation correctness**
    - **Validates: Requirements 6.2, 6.3**

  - [ ]* 7.4 Write property test for quick link persistence round-trip
    - **Property 11: Quick link persistence round-trip**
    - **Validates: Requirements 6.6, 6.7**

- [x] 8. Implement light/dark theme toggle
  - [x] 8.1 Add theme toggle button to `index.html` and implement toggle logic in `app.js`
    - Toggle `data-theme="dark"` on `<body>`; persist choice to `pd_theme`
    - On load, read `pd_theme` and apply before content renders; default to `"light"`
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_

  - [ ]* 8.2 Write property test for theme persistence round-trip
    - **Property 12: Theme persistence round-trip**
    - **Validates: Requirements 7.3, 7.4**

- [x] 9. Wire everything together and finalize
  - [x] 9.1 Connect all widget `init()` calls in the `DOMContentLoaded` handler in the correct order (Storage check → Theme → Greeting → Timer → TodoList → Links → clock interval)
    - Show the localStorage unavailable warning banner when `Storage.isAvailable()` is false
    - _Requirements: 8.2, 8.3, 9.1_

  - [ ]* 9.2 Write integration tests for cross-widget state (theme toggle, name save, timer reset)
    - Test that all widgets restore correctly from a pre-populated mock localStorage on init
    - _Requirements: 8.1, 8.2_

- [x] 10. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Property tests use `fast-check` with `numRuns: 100`; pure functions are tested in isolation with a mock localStorage
