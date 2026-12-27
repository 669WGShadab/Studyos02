# StudyOS — System Architecture

**Product:** StudyOS — Academic Life Management System  
**Document Version:** 1.0  
**Status:** Proposed — Awaiting Technical Approval  
**Architecture Type:** Modular Monolith  
**Deployment Model:** Local-First Web Application

---

# 1. Architecture Vision

StudyOS will use a modular, maintainable architecture designed for a comprehensive academic management application.

The initial release will operate as a local-first, single-user web application.

The architecture must prioritize:

- Maintainability.
- Modularity.
- Data integrity.
- Performance.
- Testability.
- Clear module boundaries.
- Future extensibility.
- Independence from paid cloud infrastructure.

The application must not become a collection of disconnected features.

All modules must operate within a coherent application architecture.

# 2. Technology Stack

The following technology stack is proposed for V1.

| Technology | Responsibility |
|---|---|
| TypeScript | Application programming language |
| React | User interface |
| Vite | Development server and build system |
| React Router | Application routing |
| Dexie.js | IndexedDB database abstraction |
| IndexedDB | Local persistent storage |
| Zod | Runtime data validation |
| CSS Modules | Component-level styling |
| Vitest | Unit and integration testing |
| React Testing Library | UI component testing |
| Playwright | End-to-end testing |

## 2.1 Technology Rules

1. TypeScript strict mode must be enabled.
2. Avoid unnecessary dependencies.
3. Prefer stable, maintained libraries.
4. Avoid paid services and mandatory external APIs.
5. Keep application logic independent of UI components.
6. Database access must go through defined repository interfaces.
7. All external and imported data must be validated.

Any change to the approved technology stack requires documented architectural approval.

# 3. Architectural Pattern

StudyOS will use a **Modular Monolith Architecture**.

The application will be deployed as one application but internally separated into independent feature modules.

Each module must have clearly defined responsibilities.

## 3.1 Main Layers

### Presentation Layer

Responsible for:

- Pages.
- Components.
- Forms.
- Navigation.
- User interactions.
- Displaying application state.

### Application Layer

Responsible for:

- Use cases.
- Application workflows.
- Coordination between modules.
- Business operation orchestration.

### Domain Layer

Responsible for:

- Core business rules.
- Domain entities.
- Validation rules.
- Domain relationships.
- Business logic.

### Infrastructure Layer

Responsible for:

- IndexedDB.
- Dexie.js.
- Repository implementations.
- Database migrations.
- Backup and restoration.
- External integrations when introduced.

## 3.2 Layering Rules

- Presentation components must not directly manipulate IndexedDB.
- Business logic must not depend on React components.
- Feature modules must not access another module's internal implementation.
- Database operations must be accessed through defined repository contracts.
- Shared domain contracts must remain independent of individual feature interfaces.

# 4. Proposed Project Structure

The project should follow this structure:

```text
Studyos02/
│
├── public/
│
├── src/
│   │
│   ├── app/
│   │   ├── App.tsx
│   │   ├── router.tsx
│   │   ├── providers/
│   │   └── layouts/
│   │
│   ├── core/
│   │   ├── domain/
│   │   ├── contracts/
│   │   ├── application/
│   │   ├── database/
│   │   ├── repositories/
│   │   ├── migrations/
│   │   ├── validation/
│   │   └── events/
│   │
│   ├── shared/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── utilities/
│   │   ├── constants/
│   │   └── styles/
│   │
│   ├── features/
│   │   ├── dashboard/
│   │   ├── academics/
│   │   ├── resources/
│   │   ├── planner/
│   │   ├── timetable/
│   │   ├── study-sessions/
│   │   ├── progress/
│   │   ├── revision/
│   │   ├── practice/
│   │   ├── assignments/
│   │   ├── examinations/
│   │   ├── notes/
│   │   ├── reading/
│   │   ├── notifications/
│   │   ├── analytics/
│   │   ├── search/
│   │   └── settings/
│   │
│   ├── assets/
│   │
│   └── main.tsx
│
├── tests/
│   ├── integration/
│   └── e2e/
│
├── docs/
│
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── README.md
├── CLAUDE.md
├── PRODUCT_SPEC.md
├── ARCHITECTURE.md
├── DATA_MODEL.md
├── MODULE_CONTRACTS.md
├── ROADMAP.md
└── DEVELOPMENT_STATUS.md
```

This is a proposed structure. It may be refined during implementation, but changes must be documented and approved.

# 5. Feature Module Architecture

Every major feature should be organized independently.

A feature may contain:

```text
feature-name/
│
├── components/
├── pages/
├── hooks/
├── services/
├── repositories/
├── types/
├── validation/
├── styles/
└── index.ts
```

Not every module needs every folder.

Modules should remain simple when their responsibilities are small.

## 5.1 Module Responsibilities

### Academics
Manages subjects, units, chapters, topics, and subtopics.

### Resources
Manages learning resources and resource-specific progress.

### Planner
Manages planned study activities and schedules.

### Timetable
Manages recurring classes and calendar events.

### Study Sessions
Records actual study activities and elapsed time.

### Progress
Calculates and presents academic progress.

### Revision
Manages revision scheduling and revision history.

### Practice
Manages questions, practice sessions, attempts, and mistakes.

### Assignments
Manages homework, assignments, and deadlines.

### Examinations
Manages examinations, syllabus coverage, and results.

### Notes
Manages academic notes, flashcards, and knowledge records.

### Reading
Manages books, reading sessions, and reading progress.

### Analytics
Generates reports from actual academic records.

### Dashboard
Presents a consolidated overview of relevant information.

# 6. Module Communication

Modules must not become tightly coupled.

Communication should use:

- Shared domain contracts.
- Repository interfaces.
- Application services.
- Explicit application events where appropriate.

Example:

When a study session is completed:

1. The Study Sessions module saves the session.
2. The session references relevant academic topics.
3. Progress calculations can use the new session.
4. Analytics can include the recorded duration.
5. The Dashboard can display the recent activity.

These operations must not require the Study Sessions module to directly manipulate the internal state of every other module.

# 7. Database Architecture

## 7.1 Storage

V1 will use IndexedDB through Dexie.js.

The database must support:

- Persistent storage.
- Indexed queries.
- Relationships through stable identifiers.
- Transactions.
- Schema migrations.
- Backup and restoration.

## 7.2 Database Rules

1. Every persistent entity must have a stable identifier.
2. Relationships must use identifiers rather than duplicated entity objects.
3. Database schema changes must use migrations.
4. Destructive operations must preserve referential integrity.
5. Related operations should use transactions where necessary.
6. Database access must be isolated from presentation components.
7. Imported data must be validated before it is accepted.

## 7.3 Repository Pattern

Each major data entity should have a defined repository interface.

Repositories provide operations such as:

- Create.
- Read.
- Update.
- Delete.
- List.
- Search.
- Filter.

The feature should depend on repository contracts rather than directly depending on Dexie implementations.

This separation will help support alternative storage implementations in the future.

# 8. Application State Management

StudyOS should use a simple and maintainable state-management strategy.

Proposed approach:

- React state for local component state.
- React Context for limited application-wide state.
- Feature-level hooks for feature-specific state.
- Repository queries for persistent application data.

A dedicated external state-management library should only be introduced if actual complexity justifies it.

Avoid unnecessary global state.

# 9. Data Validation

Zod will be used for runtime validation.

Validation should cover:

- User inputs.
- Database write operations.
- Imported backup files.
- Application settings.
- External data when applicable.

Validation errors must be understandable to users and useful to developers.

TypeScript types alone must not be treated as runtime validation.

# 10. Progress Calculation Architecture

Academic progress must be calculated consistently.

The five independent dimensions are:

1. Coverage.
2. Learning.
3. Practice.
4. Revision.
5. Mastery.

Progress calculations should be implemented in a dedicated domain or application service.

They must not be independently reimplemented inside Dashboard, Analytics, or individual feature components.

Detailed calculation formulas will be defined in the product rules and data model documentation.

# 11. Revision Engine Architecture

The Revision module must separate:

- Revision configuration.
- Revision scheduling.
- Scheduled revision instances.
- Completed revision records.
- Recall assessments.
- Next revision recommendations.

Scheduling algorithms must be independent of UI components.

The initial algorithm should be deterministic, configurable, and testable.

Advanced adaptive scheduling may be introduced in later versions.

# 12. Backup and Restoration Architecture

The application must provide user-controlled backup and restoration.

Backup files should include:

- Data schema version.
- Export date.
- Application version.
- Persistent academic records.
- Relevant settings.

Restoration must:

1. Validate the backup structure.
2. Check compatibility.
3. Detect invalid records.
4. Protect existing user data.
5. Provide a clear result.
6. Avoid silent overwriting.

The backup system must be designed alongside database migrations.

# 13. Testing Architecture

Testing must be included throughout development.

## Unit Tests

Test:

- Domain calculations.
- Validation rules.
- Revision algorithms.
- Progress calculations.
- Utility functions.

## Component Tests

Test:

- Forms.
- Interactive components.
- User input.
- Error states.
- Loading states.

## Integration Tests

Test:

- Repository operations.
- Database transactions.
- Relationships.
- Module workflows.

## End-to-End Tests

Test complete user workflows, including:

- Creating a subject.
- Creating a chapter.
- Adding learning resources.
- Planning a study session.
- Recording completed study.
- Scheduling revision.
- Recording practice results.
- Generating academic reports.
- Exporting and restoring data.

# 14. Security and Data Protection

Although V1 is a local-first application, data protection remains important.

Requirements:

- Never expose unnecessary user data.
- Validate imported files.
- Handle invalid data safely.
- Avoid executing imported content.
- Avoid storing secrets in source code.
- Provide explicit confirmation for destructive actions.
- Keep backups under user control.

# 15. User Interface Architecture

The interface should use reusable shared components.

Examples:

- Buttons.
- Inputs.
- Select menus.
- Dialogs.
- Modals.
- Cards.
- Tables.
- Navigation.
- Progress indicators.
- Calendar components.
- Notification components.

Feature-specific interfaces should remain inside their respective modules.

Global design tokens should control:

- Colors.
- Typography.
- Spacing.
- Borders.
- Radius.
- Shadows.
- Responsive breakpoints.

# 16. Future Cloud Synchronization

Cloud synchronization is outside the scope of V1.

However, the architecture must avoid unnecessary dependencies on local database implementation.

Future synchronization may introduce:

- User authentication.
- Remote storage.
- Conflict resolution.
- Multi-device synchronization.
- Cloud backups.

The initial application should use stable identifiers, clear data ownership, timestamps where appropriate, and repository abstractions.

Future synchronization must be designed carefully rather than assumed to be automatic.

# 17. Performance and Reliability

Requirements:

- Avoid unnecessary re-rendering.
- Use efficient database queries.
- Index frequently queried fields.
- Paginate or virtualize large lists when appropriate.
- Keep expensive calculations out of frequently rendered components.
- Handle database errors gracefully.
- Preserve data during application updates.
- Test migrations against representative existing data.

# 18. Development Rules

All contributors must follow these rules:

1. Read PRODUCT_SPEC.md before implementing features.
2. Read ARCHITECTURE.md before changing architecture.
3. Follow DATA_MODEL.md and MODULE_CONTRACTS.md.
4. Do not independently redesign shared database structures.
5. Do not introduce unnecessary dependencies.
6. Do not modify unrelated modules.
7. Do not replace existing files without reviewing their contents.
8. Include tests with meaningful functionality.
9. Document architectural changes.
10. Submit changes through review before merging into main.

# 19. Architectural Decision Process

Any significant architectural change must include:

- The problem being addressed.
- The proposed solution.
- Alternatives considered.
- Expected benefits.
- Potential disadvantages.
- Affected modules.
- Migration requirements.

Approved decisions should be recorded in a separate architectural decision log.

# 20. Definition of Architectural Completion

The architecture is ready for implementation when:

- The technology stack is approved.
- Module boundaries are defined.
- Data access rules are established.
- Database responsibilities are clear.
- Module communication is documented.
- Testing strategy is established.
- Backup and migration responsibilities are defined.
- Both developers can follow the same architectural rules.

---

**End of Architecture Document — Version 1.0**
# 21. Multi-Developer Collaboration and Integration Rules

## 21.1 Central Architecture Ownership

The shared architecture, database schema, domain contracts, and application-wide interfaces must have a single approved source of truth.

Individual feature developers must not independently redesign these shared structures.

## 21.2 Module Independence

Each feature developer must work within the assigned module.

A feature must not directly access another feature's internal components, repositories, database tables, or implementation details.

Cross-module communication must use approved contracts and application services.

## 21.3 Shared Code Ownership

The following areas require central review before modification:

- Core domain types.
- Database schema.
- Database migrations.
- Repository interfaces.
- Shared UI components.
- Application routing.
- Global styles and design tokens.

## 21.4 File Modification Rules

Every development assignment must identify:

- Files to create.
- Files to modify.
- Files that must remain unchanged.
- Dependencies required.
- Expected behaviour.
- Required tests.

Developers must inspect existing files before modifying them.

## 21.5 Integration Rules

All contributions must be developed on separate Git branches.

Each contribution must include:

- A clear description.
- Complete source files.
- Tests.
- Any required migration.
- Documentation updates.

Contributions must be reviewed before merging into the main branch.

## 21.6 No Assumed Integration

A module is not considered integrated merely because its files exist.

Its database operations, interfaces, navigation, and interactions with other modules must be tested within the actual application.