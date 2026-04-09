# Requirements Document

## Introduction

A personal dashboard web app built with vanilla HTML, CSS, and JavaScript. It runs entirely in the browser with no backend, storing all user data in Local Storage. The dashboard provides a greeting with time/date, a configurable Pomodoro focus timer, a to-do list, and quick-access links. It also supports light/dark mode and a custom user name. Deployable as a static site on GitHub Pages or as a browser extension.

## Glossary

- **Dashboard**: The single-page web application that hosts all widgets.
- **Greeting_Widget**: The UI component that displays the current time, date, and a personalized greeting.
- **Timer_Widget**: The UI component that implements the Pomodoro-style focus timer.
- **Todo_Widget**: The UI component that manages the user's task list.
- **Links_Widget**: The UI component that displays and manages quick-access link buttons.
- **Local_Storage**: The browser's `localStorage` API used for all client-side data persistence.
- **Theme**: The visual color scheme of the Dashboard, either light or dark.
- **User_Name**: A custom name entered by the user, displayed in the greeting.
- **Pomodoro_Duration**: The configurable countdown duration for the Timer_Widget, defaulting to 25 minutes.
- **Task**: A single to-do item with a text label and a completion state.
- **Quick_Link**: A saved entry consisting of a label and a URL that opens in a new browser tab.

---

## Requirements

### Requirement 1: Time, Date, and Greeting Display

**User Story:** As a user, I want to see the current time, date, and a contextual greeting when I open the dashboard, so that I have an at-a-glance overview of the moment.

#### Acceptance Criteria

1. THE Greeting_Widget SHALL display the current time in HH:MM format, updated every second.
2. THE Greeting_Widget SHALL display the current date in a human-readable format (e.g., "Monday, July 14, 2025").
3. WHEN the local hour is between 05:00 and 11:59, THE Greeting_Widget SHALL display the greeting "Good morning".
4. WHEN the local hour is between 12:00 and 17:59, THE Greeting_Widget SHALL display the greeting "Good afternoon".
5. WHEN the local hour is between 18:00 and 21:59, THE Greeting_Widget SHALL display the greeting "Good evening".
6. WHEN the local hour is between 22:00 and 04:59, THE Greeting_Widget SHALL display the greeting "Good night".

---

### Requirement 2: Custom Name in Greeting

**User Story:** As a user, I want to set my name so that the greeting feels personal.

#### Acceptance Criteria

1. THE Greeting_Widget SHALL provide an input field for the user to enter a User_Name.
2. WHEN the user submits a non-empty User_Name, THE Greeting_Widget SHALL display the greeting in the format "[greeting], [User_Name]!".
3. WHEN no User_Name has been saved, THE Greeting_Widget SHALL display the greeting without a name suffix.
4. WHEN the user saves a User_Name, THE Dashboard SHALL persist the User_Name to Local_Storage.
5. WHEN the Dashboard loads, THE Greeting_Widget SHALL retrieve and display the previously saved User_Name from Local_Storage.

---

### Requirement 3: Focus Timer

**User Story:** As a user, I want a countdown timer so that I can time focused work sessions.

#### Acceptance Criteria

1. THE Timer_Widget SHALL display the remaining time in MM:SS format.
2. WHEN the user activates the start control, THE Timer_Widget SHALL begin counting down from the current Pomodoro_Duration.
3. WHEN the timer reaches 00:00, THE Timer_Widget SHALL stop automatically and notify the user via a browser notification or an audible alert.
4. WHEN the user activates the stop control, THE Timer_Widget SHALL pause the countdown at the current remaining time.
5. WHEN the user activates the reset control, THE Timer_Widget SHALL stop the countdown and restore the display to the full Pomodoro_Duration.
6. WHILE the timer is running, THE Timer_Widget SHALL disable the start control and enable the stop and reset controls.
7. WHILE the timer is stopped or paused, THE Timer_Widget SHALL enable the start control.

---

### Requirement 4: Configurable Pomodoro Duration

**User Story:** As a user, I want to change the timer duration so that I can adapt it to my preferred work session length.

#### Acceptance Criteria

1. THE Timer_Widget SHALL provide an input field that accepts a Pomodoro_Duration value in whole minutes between 1 and 120.
2. WHEN the user saves a new Pomodoro_Duration, THE Timer_Widget SHALL update the displayed time to reflect the new duration.
3. WHEN the user saves a new Pomodoro_Duration, THE Dashboard SHALL persist the value to Local_Storage.
4. WHEN the Dashboard loads, THE Timer_Widget SHALL retrieve the saved Pomodoro_Duration from Local_Storage and use it as the starting time.
5. IF no Pomodoro_Duration has been saved, THE Timer_Widget SHALL default to 25 minutes.
6. IF the user enters a value outside the range of 1 to 120, THE Timer_Widget SHALL display a validation error and reject the value.

---

### Requirement 5: To-Do List

**User Story:** As a user, I want to manage a list of tasks so that I can track what I need to do.

#### Acceptance Criteria

1. THE Todo_Widget SHALL provide an input field and a submit control for adding a new Task.
2. WHEN the user submits a non-empty Task label, THE Todo_Widget SHALL add the Task to the list and display it.
3. IF the user submits an empty Task label, THE Todo_Widget SHALL reject the submission and display a validation message.
4. WHEN the user activates the complete control on a Task, THE Todo_Widget SHALL toggle the Task's completion state and update its visual appearance.
5. WHEN the user activates the edit control on a Task, THE Todo_Widget SHALL allow the user to modify the Task's label inline.
6. WHEN the user saves an edited Task label, THE Todo_Widget SHALL update the Task in the list and persist the change to Local_Storage.
7. WHEN the user activates the delete control on a Task, THE Todo_Widget SHALL remove the Task from the list and persist the change to Local_Storage.
8. WHEN any Task is added, updated, or deleted, THE Dashboard SHALL persist the full task list to Local_Storage.
9. WHEN the Dashboard loads, THE Todo_Widget SHALL retrieve and display all previously saved Tasks from Local_Storage.

---

### Requirement 6: Quick Links

**User Story:** As a user, I want to save and access my favorite websites quickly so that I can navigate to them in one click.

#### Acceptance Criteria

1. THE Links_Widget SHALL provide input fields for a link label and a URL, and a submit control for adding a new Quick_Link.
2. WHEN the user submits a Quick_Link with a non-empty label and a valid URL, THE Links_Widget SHALL add the Quick_Link and display it as a button.
3. IF the user submits a Quick_Link with an empty label or an invalid URL, THE Links_Widget SHALL display a validation error and reject the submission.
4. WHEN the user activates a Quick_Link button, THE Dashboard SHALL open the associated URL in a new browser tab.
5. WHEN the user activates the delete control on a Quick_Link, THE Links_Widget SHALL remove the Quick_Link and persist the change to Local_Storage.
6. WHEN any Quick_Link is added or deleted, THE Dashboard SHALL persist the full links list to Local_Storage.
7. WHEN the Dashboard loads, THE Links_Widget SHALL retrieve and display all previously saved Quick_Links from Local_Storage.

---

### Requirement 7: Light / Dark Mode

**User Story:** As a user, I want to switch between light and dark themes so that I can use the dashboard comfortably in different lighting conditions.

#### Acceptance Criteria

1. THE Dashboard SHALL provide a toggle control to switch between light and dark Theme.
2. WHEN the user activates the theme toggle, THE Dashboard SHALL apply the selected Theme to all visible UI elements immediately.
3. WHEN the user selects a Theme, THE Dashboard SHALL persist the Theme preference to Local_Storage.
4. WHEN the Dashboard loads, THE Dashboard SHALL retrieve the saved Theme from Local_Storage and apply it before rendering content.
5. IF no Theme preference has been saved, THE Dashboard SHALL apply the light Theme by default.

---

### Requirement 8: Data Persistence and Cross-Session Continuity

**User Story:** As a user, I want my data to be available when I reopen the dashboard, so that I don't lose my tasks, links, or settings.

#### Acceptance Criteria

1. THE Dashboard SHALL store all user data (tasks, links, User_Name, Pomodoro_Duration, Theme) exclusively in Local_Storage.
2. WHEN the Dashboard loads, THE Dashboard SHALL restore all widgets to their last saved state within 500ms of page load.
3. IF Local_Storage is unavailable, THE Dashboard SHALL display a warning message and operate in a stateless mode without attempting to write data.

---

### Requirement 9: Cross-Browser Compatibility and Deployment

**User Story:** As a user, I want the dashboard to work reliably in any modern browser, so that I'm not locked into a specific environment.

#### Acceptance Criteria

1. THE Dashboard SHALL function correctly in the current stable versions of Chrome, Firefox, Edge, and Safari.
2. THE Dashboard SHALL be deployable as a static site with no server-side dependencies.
3. THE Dashboard SHALL consist of exactly one HTML file, one CSS file inside a `css/` directory, and one JavaScript file inside a `js/` directory.
