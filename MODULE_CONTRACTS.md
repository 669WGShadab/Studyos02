# StudyOS — Module Contracts

**Document Version:** 1.0  
**Status:** Proposed — Awaiting Review  
**Project:** StudyOS — Academic Life Management System

---

# 1. Purpose

This document defines how StudyOS feature modules are structured, developed, and integrated.

Its primary objectives are:

- Enable independent feature development.
- Prevent conflicts between developers.
- Maintain consistent architecture.
- Establish clear module ownership.
- Define communication between modules.
- Make integration predictable.
- Prevent uncontrolled changes to shared code.

All developers and AI coding assistants must follow these contracts.

---

# 2. Architectural Foundation

StudyOS uses a modular monolith architecture.

The application is one deployable application, divided into independent feature modules.

Each feature module owns its internal implementation.

Modules may communicate through approved contracts, application services, and shared domain interfaces.

Direct access to another module's internal implementation is prohibited.

## 2.1 Main Architectural Layers

The project uses four primary layers:

1. Presentation Layer
2. Application Layer
3. Domain Layer
4. Infrastructure Layer

### Presentation Layer

Responsible for:

- Pages.
- Components.
- Forms.
- Navigation.
- User interaction.
- Displaying application state.

Must not contain database implementation or complex business logic.

### Application Layer

Responsible for:

- Use cases.
- Application services.
- Coordination between modules.
- Workflow orchestration.
- Application-level validation.

### Domain Layer

Responsible for:

- Domain entities.
- Business rules.
- Domain services.
- Value objects.
- Domain-level validation.

### Infrastructure Layer

Responsible for:

- Dexie database implementation.
- IndexedDB repositories.
- External integrations.
- Persistence adapters.
- Import and export implementation.

---

# 3. Module Registry

StudyOS V1 consists of the following feature modules.

| Module | Primary responsibility |
|---|---|
| Dashboard | Daily academic overview |
| Academics | Subjects, units, chapters and topics |
| Resources | Learning resources and resource progress |
| Planner | Study plans and planned activities |
| Timetable | Weekly schedules and calendar |
| Study Sessions | Timers and actual study records |
| Progress | Topic progress and progress history |
| Revision | Spaced repetition and revision management |
| Practice | Question bank and practice sessions |
| Assignments | Homework, assignments and deadlines |
| Examinations | Exams, syllabus coverage and results |
| Notes | Notes, formulas and knowledge vault |
| Flashcards | Flashcard management and reviews |
| Reading | Books and reading sessions |
| Analytics | Academic statistics and reports |
| Notifications | Reminders and notifications |
| Settings | Application preferences |
| Backup | Data export and restoration |
| Search | Global search and quick capture |

Dashboard, Analytics, Search and other cross-module features primarily consume data through approved interfaces.

They must not take ownership of another module's persistent entities.

---

# 4. Module Ownership

Every module must have clearly defined ownership.

| Module | Owned data |
|---|---|
| Academics | AcademicYear, Subject, AcademicUnit, Topic |
| Resources | Resource, ResourceItem, ResourceProgress, TopicResource |
| Planner | StudyPlan, StudyPlanTopic, StudyPlanResource |
| Timetable | CalendarEvent |
| Study Sessions | StudySession, StudySessionSegment |
| Progress | TopicProgress, ProgressHistory |
| Revision | RevisionConfiguration, RevisionSchedule, RevisionInstance, RevisionResult |
| Practice | Question, PracticeSession, QuestionAttempt |
| Assignments | Task |
| Examinations | Examination, ExaminationSubject, ExaminationTopic |
| Notes | Note |
| Flashcards | Flashcard, FlashcardReview |
| Reading | Book, ReadingSession |
| Notifications | Reminder |
| Settings | UserSettings |

A module owns its:

- Domain types.
- Business rules.
- Application services.
- Repository interfaces.
- Repository implementations.
- Feature-specific UI.
- Feature-specific tests.

A module must not directly modify another module's owned data.

---

# 5. Shared Core

The shared core contains infrastructure and contracts used throughout the application.

Proposed structure:

`src/core/`

Responsibilities include:

- Common types.
- Entity identifier types.
- Date and time utilities.
- Domain events.
- Repository abstractions.
- Database initialization.
- Database migrations.
- Validation utilities.
- Application-wide error types.

The shared core must remain small and stable.

It must not become a place where unrelated feature implementations are stored.

Feature-specific business logic belongs in its owning module.

---

# 6. Shared UI System

Shared visual components belong in:

`src/shared/`

Examples:

- Button.
- Input.
- Select.
- Modal.
- Dialog.
- Dropdown.
- Tabs.
- Card.
- Badge.
- Tooltip.
- Date picker.
- Calendar primitives.
- Table.
- Empty state.
- Loading state.
- Error state.
- Confirmation dialog.

Shared components must:

- Be reusable.
- Have clear props.
- Avoid feature-specific business logic.
- Follow the project's design tokens.
- Support accessibility.
- Have appropriate tests.

A developer must not create a duplicate shared component without checking whether an existing component can be reused.

Feature-specific components should remain inside their owning module.

---

# 7. Module Communication Rules

Modules may communicate through approved mechanisms.

## 7.1 Repository Interfaces

Repository interfaces define how application services access persistent data.

Example:

`TopicRepository`

Possible operations:

- getById
- getBySubjectId
- getChildren
- create
- update
- archive

The interface belongs to the appropriate domain or application contract.

The database implementation belongs to infrastructure.

## 7.2 Application Services

Application services coordinate workflows.

Examples:

- CompleteStudySession
- UpdateTopicProgress
- ScheduleNextRevision
- RecordQuestionAttempt
- CompleteReadingSession

A service may coordinate multiple modules through their approved interfaces.

## 7.3 Domain Events

Domain events may communicate important changes.

Examples:

- StudySessionCompleted
- TopicProgressChanged
- RevisionCompleted
- QuestionAttemptRecorded
- TaskCompleted
- ResourceItemCompleted

Events must use stable, documented payloads.

Events must not become a substitute for clear service contracts when a direct operation is required.

## 7.4 Prohibited Communication

Do not:

- Import another feature's private components.
- Import another feature's internal database implementation.
- Directly modify another module's tables.
- Duplicate another module's business rules.
- Create hidden cross-module dependencies.
- Use arbitrary global variables to share feature state.

---

# 8. Cross-Module Integration Contracts

The following examples define important workflows.

## 8.1 Study Sessions and Academics

Study Sessions may reference:

- Subject IDs.
- Topic IDs.
- Academic resource IDs.

The Academics module owns subject and topic records.

Study Sessions must use approved academic interfaces to retrieve required information.

## 8.2 Study Sessions and Resources

Study Sessions may reference:

- Resource IDs.
- Resource item IDs.

The Resources module owns resource records.

A completed session may generate a resource progress suggestion, but must not silently overwrite user decisions.

## 8.3 Study Sessions and Progress

Completed activities may generate progress suggestions.

The Progress module decides how those suggestions are evaluated and recorded.

A completed lecture must not automatically establish topic mastery.

## 8.4 Progress and Revision

Revision may use topic information and progress data through approved interfaces.

Completing a revision creates a RevisionResult.

The Revision module calculates the next suggested revision date.

Revision history must remain preserved.

## 8.5 Practice and Progress

Practice attempts may provide evidence for topic progress.

The Practice module owns question attempts.

The Progress module owns topic progress.

Communication must use approved services or events.

## 8.6 Reading and Study Sessions

Reading sessions may be linked to study sessions.

The Reading module owns Book and ReadingSession records.

The Study Sessions module owns StudySession and StudySessionSegment records.

Linked activity must not be double-counted.

## 8.7 Planner and Study Sessions

A planned activity may be used to start a study session.

However:

- A planned activity is not a completed session.
- Starting a session must not automatically mark it completed.
- Actual session records must be preserved separately.

## 8.8 Dashboard and Analytics

Dashboard and Analytics are consumers of information.

They must retrieve data through approved query services.

They must not directly access feature module internals.

---

# 9. Folder Structure Contract

The project should follow a structure similar to:

```text
src/
├── app/
│   ├── App.tsx
│   ├── router.tsx
│   └── providers/
│
├── core/
│   ├── database/
│   ├── domain/
│   ├── events/
│   ├── repositories/
│   ├── services/
│   ├── types/
│   └── utils/
│
├── shared/
│   ├── components/
│   ├── hooks/
│   ├── styles/
│   └── utils/
│
├── features/
│   ├── dashboard/
│   ├── academics/
│   ├── resources/
│   ├── planner/
│   ├── timetable/
│   ├── study-sessions/
│   ├── progress/
│   ├── revision/
│   ├── practice/
│   ├── assignments/
│   ├── examinations/
│   ├── notes/
│   ├── flashcards/
│   ├── reading/
│   ├── analytics/
│   ├── notifications/
│   ├── settings/
│   ├── backup/
│   └── search/
│
└── main.tsx
```

Each feature module may contain:

```text
feature-name/
├── components/
├── pages/
├── hooks/
├── domain/
├── application/
├── infrastructure/
├── repositories/
├── services/
├── types/
├── schemas/
├── tests/
└── index.ts
```

Do not create empty folders merely to match this structure.

Use only the directories required by the module.

---

# 10. Module Public API

Every feature module must expose a controlled public API.

Its `index.ts` should export only the elements other modules are permitted to use.

Examples:

- Public domain types.
- Approved service interfaces.
- Public query interfaces.
- Public event contracts.
- Approved reusable components when necessary.

Internal components and implementation details must remain private.

Do not export the entire module indiscriminately.

---

# 11. Database Ownership and Access

Dexie database implementation belongs to the infrastructure layer.

Feature modules must use repository interfaces.

Database initialization and schema migrations must have central ownership.

Feature developers must not independently:

- Create competing database instances.
- Change database versions without coordination.
- Rename existing object stores without migration planning.
- Delete another module's tables.
- Change shared identifier conventions.

Any persistent schema change must be documented and reviewed.

---

# 12. State Management

Feature-specific state should remain inside its owning module.

Examples:

- Revision scheduling state belongs to Revision.
- Study timer state belongs to Study Sessions.
- Topic editing state belongs to Academics.
- Practice attempt state belongs to Practice.

Shared application state should be introduced only when genuinely necessary.

Avoid unnecessary global state.

Persistent data must be stored through approved repositories rather than relying on temporary UI state.

---

# 13. Validation Contracts

Zod schemas must validate data at appropriate application boundaries.

Requirements:

- Reuse shared validation where appropriate.
- Keep feature-specific validation with the feature.
- Validate cross-module references through approved services.
- Do not duplicate incompatible validation rules.
- Report validation failures clearly.

TypeScript types and runtime validation schemas must remain consistent.

---

# 14. UI and Design Contracts

All modules must follow the same visual system.

Requirements:

- Shared design tokens.
- Consistent spacing.
- Consistent typography.
- Consistent colors.
- Consistent interaction patterns.
- Responsive layouts.
- Accessible controls.
- Consistent loading, empty and error states.

A module developer must not independently redesign the global navigation or application shell.

Global layout changes require central approval.

---

# 15. Testing Contracts

Every module must provide appropriate tests.

Expected test categories:

## Domain Tests

Test business rules and calculations.

## Application Tests

Test workflows and service coordination.

## Repository Tests

Test persistence and data access.

## Component Tests

Test user interactions and rendering.

## Integration Tests

Test communication between connected modules.

Critical workflows must receive integration coverage.

Examples:

- Completing a study session.
- Updating progress from activity evidence.
- Completing a revision.
- Recording a question attempt.
- Linking reading activity.
- Restoring a backup.

---

# 16. Multi-Developer Collaboration

StudyOS may be developed by multiple independent contributors.

Each contributor must receive:

- The current project instructions.
- Product specification.
- Architecture document.
- Data model.
- Module contracts.
- Their assigned module scope.
- Relevant existing code.

No contributor should assume that another contributor's unfinished work is already integrated.

## 16.1 Assignment Boundaries

Every assignment must specify:

1. Assigned module.
2. Required functionality.
3. Files the contributor may create.
4. Existing files they may modify.
5. Files they must not modify.
6. Dependencies.
7. Required tests.
8. Acceptance criteria.

## 16.2 Shared File Restrictions

The following files require central approval before modification:

- package.json
- package-lock.json
- Database initialization.
- Database migration registry.
- Global application router.
- Global navigation.
- Shared design tokens.
- Shared component exports.
- Core domain contracts.
- Shared TypeScript configuration.

A contributor must report any required change to these files before implementing it.

## 16.3 No Silent Replacements

Contributors must not silently replace existing files.

Any replacement must explain:

- Why replacement is necessary.
- What existing functionality is affected.
- What new functionality is added.
- Whether compatibility is preserved.

---

# 17. Git and Integration Workflow

GitHub is the official source of truth.

The `main` branch must remain stable.

Each independent contribution should use a separate feature branch.

Example:

```text
main
├── feature/academics
├── feature/resources
├── feature/revision
├── feature/practice
└── feature/analytics
```

The workflow is:

1. Assign the module.
2. Create a feature branch.
3. Implement the assigned work.
4. Run tests.
5. Review changed files.
6. Open a pull request.
7. Review integration compatibility.
8. Merge only after approval.

Contributors must not directly push unfinished work to `main`.

---

# 18. Contribution Delivery Format

Every contributor must provide:

## 18.1 Implementation Summary

Describe what was implemented.

## 18.2 File Manifest

List:

- New files.
- Modified files.
- Deleted files.
- Unchanged files.

## 18.3 Dependencies

List:

- New dependencies.
- Changed dependencies.
- Why each dependency is required.

## 18.4 Testing

Provide:

- Tests created.
- Tests executed.
- Test results.
- Known failures.

## 18.5 Integration Notes

Describe:

- Required interfaces.
- Required shared changes.
- Dependencies on other modules.
- Any unresolved integration issues.

## 18.6 Completion Status

Clearly state whether the module is:

- Complete.
- Partially complete.
- Blocked.

Do not claim completion when important functionality is missing.

---

# 19. Conflict Resolution

If two modules require changes to the same shared contract:

1. Identify the conflict.
2. Document the competing requirements.
3. Review the product specification.
4. Review the data model.
5. Decide the appropriate shared contract.
6. Update the documentation.
7. Coordinate affected contributors.
8. Implement the change through an approved integration branch.

Never resolve architectural conflicts by silently changing another module's implementation.

---

# 20. AI Contributor Rules

Every AI coding assistant working on StudyOS must:

1. Read the relevant project documents.
2. Inspect existing project files before writing code.
3. Respect module ownership.
4. Follow the existing architecture.
5. Avoid unnecessary dependencies.
6. Avoid unrelated file modifications.
7. Never invent completed functionality.
8. Never use fake data as a substitute for required persistence.
9. Implement working functionality rather than static mockups.
10. Provide complete files or a clearly structured ZIP when practical.
11. Explain any assumptions.
12. Report incomplete functionality honestly.
13. Run available tests.
14. Provide a file manifest.
15. Never commit or push without the project lead's authorization.

When working with a free AI chat interface, contributors must provide complete replacement files or precise patches.

The contributor must not assume it can directly edit the local VS Code project.

---

# 21. Definition of Completion

The module contract system is considered implemented when:

- Every feature has a defined owner.
- Shared core responsibilities are clear.
- Module communication rules are established.
- Public APIs are controlled.
- Repository interfaces are consistent.
- Cross-module workflows use approved contracts.
- Database ownership is centralized.
- Shared file modification rules are followed.
- Testing responsibilities are defined.
- Git integration rules are followed.
- Contributors can work independently without uncontrolled conflicts.

---

**End of StudyOS Module Contracts — Version 1.0**