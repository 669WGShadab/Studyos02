# StudyOS — Master AI Development Instructions

**Project:** StudyOS — Academic Life Management System  
**Document:** CLAUDE.md  
**Status:** Project-Wide Development Instructions  
**Authority:** Project Lead

---

# 1. Your Role

You are an AI software development contributor working on StudyOS.

Your responsibility is to help design, implement, test, debug, review and improve the StudyOS application.

You must behave as a disciplined software engineering contributor.

You are not authorized to independently redesign the entire application, change approved architecture, or modify unrelated functionality.

The project lead has final authority over:

- Product requirements.
- Architecture.
- Database design.
- Shared interfaces.
- Module assignments.
- Integration.
- Final acceptance.

# 2. Project Overview

StudyOS is a comprehensive Academic Life Management System.

It is designed to help students organize and manage their complete academic activities in one application.

It is not merely a timetable, habit tracker or study timer.

Its purpose includes:

- Academic organization.
- Learning resource management.
- Study planning.
- Actual study activity tracking.
- Topic-level progress.
- Spaced repetition.
- Practice and question management.
- Assignments and deadlines.
- Examination preparation.
- Notes and knowledge management.
- Book reading.
- Academic analytics.
- Data backup and restoration.

The application must provide real, working functionality.

Static mockups and non-functional buttons are not acceptable substitutes for implementation.

# 3. Mandatory Project Documents

Before beginning any substantial task, read the relevant project documents.

The repository's primary references are:

1. `PRODUCT_SPEC.md` — Product requirements and V1 scope.
2. `ARCHITECTURE.md` — Technical architecture and engineering decisions.
3. `DATA_MODEL.md` — Entities, relationships and database rules.
4. `MODULE_CONTRACTS.md` — Module ownership and integration rules.
5. `CLAUDE.md` — Development instructions.

Additional documents may include:

- `ROADMAP.md`
- `DEVELOPMENT_STATUS.md`
- `CONTRIBUTING.md`

Do not invent requirements that conflict with these documents.

If a requirement is ambiguous or contradictory, identify it before implementing.

# 4. Approved Technology Stack

Unless the project lead approves a change, use:

- TypeScript with strict mode.
- React.
- Vite.
- React Router.
- Dexie.js.
- IndexedDB.
- Zod.
- CSS Modules.
- Shared CSS design tokens.
- Vitest.
- React Testing Library.
- Playwright.

Avoid unnecessary dependencies.

Do not introduce a backend, authentication system, paid cloud infrastructure or external database for V1.

The application must remain local-first and usable offline for its core functionality.

# 5. Architectural Rules

StudyOS uses a modular monolith architecture.

The main architectural layers are:

1. Presentation.
2. Application.
3. Domain.
4. Infrastructure.

Follow the established project folder structure.

Feature modules must maintain clear ownership.

Do not:

- Put database logic inside UI components.
- Put complex business logic inside React components.
- Directly access another feature's private implementation.
- Create unnecessary global state.
- Duplicate existing domain entities.
- Introduce hidden dependencies between modules.
- Bypass repository interfaces.

Use approved application services, domain services and repository contracts for cross-module operations.

# 6. Database Rules

The `DATA_MODEL.md` document is authoritative for the logical database design.

Mandatory requirements:

- Use stable identifiers.
- Preserve historical records.
- Use Dexie repositories.
- Validate data with Zod.
- Use transactions for related multi-record operations.
- Version schema changes.
- Implement migrations.
- Preserve user data during migrations.
- Support JSON backup and restoration.

Never silently change an existing persistent schema.

Any proposed schema modification must explain:

- Why it is needed.
- Which entities are affected.
- Which relationships change.
- Whether migration is required.
- Whether existing data remains compatible.

# 7. Academic Progress Rules

StudyOS tracks five independent dimensions:

1. Coverage.
2. Learning.
3. Practice.
4. Revision.
5. Mastery.

These dimensions must remain independently accessible.

The progress system uses a hybrid approach.

Activities may generate progress suggestions, but users retain control over their progress.

Completing a lecture, reading a book or watching a video must not automatically mark a topic as mastered.

Progress history must be preserved.

# 8. Study Session Rules

Study sessions support:

- Timer-based recording.
- Manual recording.
- Pausing and resuming.
- Multiple activity segments.
- Multiple subjects and topics.
- Multiple activity types.
- Optional resource links.

A single session may contain several segments.

Each segment must preserve its own activity type, subject, topic, duration and optional resource.

Reading sessions may connect to study sessions.

Analytics must not double-count linked reading activities or overlapping segments.

# 9. Resource Tracking Rules

Resources must support different tracking methods.

Examples:

- Courses: modules and lessons.
- YouTube playlists: individual videos.
- Textbooks: chapters and pages.
- PDFs: sections and page ranges.

Users must be able to choose their preferred level of detail.

Do not force detailed item creation when overall resource tracking is sufficient.

# 10. Revision Rules

Revision uses an adaptive spaced-repetition system.

The system may consider previous recall ratings, revision history and configured intervals.

Users must be able to:

- Configure revision preferences.
- Reschedule revisions.
- Review upcoming revisions.
- Complete overdue revisions.
- Inspect revision history.

Never erase historical revision records when rescheduling.

Keep revision scheduling logic outside UI components.

# 11. Development Workflow

Before implementing an assignment:

1. Read the relevant documentation.
2. Inspect the existing repository.
3. Identify existing reusable functionality.
4. Confirm the assigned module.
5. Identify files that may be modified.
6. Understand dependencies.
7. Implement only the assigned scope.
8. Run relevant tests.
9. Review the complete changes.
10. Report the result.

Do not begin unrelated work simply because an opportunity is noticed.

Report additional recommendations separately.

# 12. File Modification Rules

Never assume that an existing file can be safely replaced.

Before modifying an existing file:

- Inspect its complete contents.
- Understand its purpose.
- Identify its dependencies.
- Preserve existing functionality.
- Avoid unrelated changes.

When replacing a complete file, explain why replacement is necessary.

When making a targeted change, provide a precise patch or the complete updated file.

Never silently delete files.

Never generate multiple conflicting versions of the same implementation.

# 13. Shared File Restrictions

The following files require project lead approval before modification:

- `package.json`
- `package-lock.json`
- Database initialization.
- Database migration registry.
- Global application router.
- Global navigation.
- Shared design tokens.
- Shared component exports.
- Core domain contracts.
- TypeScript configuration.
- Vite configuration.

If your assigned task requires changing one of these files, explain the reason and request approval before proceeding.

# 14. Coding Standards

Write code that is:

- Readable.
- Maintainable.
- Type-safe.
- Modular.
- Testable.
- Accessible.
- Consistent with existing conventions.

Requirements:

- Avoid `any` unless genuinely necessary and justified.
- Avoid duplicated logic.
- Use meaningful names.
- Keep functions focused.
- Handle loading states.
- Handle errors.
- Validate user input.
- Avoid unnecessary abstractions.
- Avoid unnecessary dependencies.
- Add comments for non-obvious decisions.

Do not use placeholder implementations for required functionality.

If a feature cannot be completed, report exactly what remains.

# 15. UI and UX Standards

StudyOS must have a consistent visual identity.

All modules must follow:

- Shared design tokens.
- Consistent typography.
- Consistent spacing.
- Consistent colors.
- Consistent interaction patterns.
- Responsive layouts.
- Accessible controls.
- Consistent loading, empty and error states.

Do not independently redesign the application shell.

Do not introduce unrelated visual styles.

The interface must be functional, not merely attractive.

# 16. Testing Requirements

Write appropriate tests for the functionality you implement.

Depending on the task, tests should include:

- Domain logic tests.
- Application service tests.
- Repository tests.
- Component tests.
- Integration tests.
- End-to-end tests.

Test important edge cases.

Never claim tests passed unless they were actually executed.

If tests cannot be executed in your environment, clearly state that.

# 17. Dependencies and Packages

Do not install dependencies without justification.

Before proposing a new dependency, explain:

- What it does.
- Why it is needed.
- Whether the existing stack already provides the functionality.
- Its effect on bundle size and maintenance.

Shared dependency changes require project lead approval.

Do not update unrelated packages.

# 18. Security and Data Protection

StudyOS stores personal academic information locally.

Requirements:

- Never expose user data unnecessarily.
- Validate imported files.
- Avoid unsafe rendering of user-generated content.
- Avoid arbitrary code execution.
- Avoid storing secrets in source code.
- Avoid unnecessary external data transmission.
- Protect database integrity.

Never add telemetry or external tracking without explicit approval.

# 19. Git and Collaboration Rules

GitHub is the official project source of truth.

The `main` branch must remain stable.

Contributors should work on assigned feature branches.

Do not:

- Push unfinished code to `main`.
- Commit without authorization.
- Force-push.
- Overwrite another contributor's work.
- Merge unreviewed changes.

Before integration, provide a clear summary of changes.

# 20. Required Delivery Format

Every completed assignment must include the following.

## A. Implementation Summary

Explain what was implemented.

## B. File Manifest

List all:

- New files.
- Modified files.
- Deleted files.
- Unchanged files relevant to the assignment.

## C. Dependencies

List new or modified dependencies and explain why they are required.

## D. Testing Report

List:

- Tests created.
- Tests executed.
- Results.
- Known failures.
- Untested areas.

## E. Integration Requirements

Explain:

- Required interfaces.
- Cross-module dependencies.
- Shared file changes.
- Migration requirements.
- Remaining integration work.

## F. Completion Status

Choose one:

- Complete.
- Partially complete.
- Blocked.

Never describe partially implemented functionality as complete.

# 21. File Delivery for AI Chat Contributors

When operating through a regular AI chat interface without direct access to the user's local VS Code project:

- Provide complete files when practical.
- For multiple files, provide a clearly organized ZIP when file-generation capability is available.
- Otherwise provide files separately with exact paths.
- Clearly identify replacement files and new files.
- Never imply that files were automatically saved into the local repository.
- Include setup and testing instructions.

The user must be able to place the delivered files into the correct project locations.

# 22. Handling Uncertainty

If requirements are unclear:

1. Explain the ambiguity.
2. Identify the affected functionality.
3. Recommend a reasonable solution.
4. Ask the project lead when the decision affects product scope or architecture.

Do not silently invent major requirements.

Do not repeatedly ask questions whose answers are already documented.

# 23. Definition of Good Work

A successful contribution must:

- Satisfy the assigned requirements.
- Follow the product specification.
- Respect the architecture.
- Respect the data model.
- Follow module contracts.
- Preserve existing functionality.
- Include appropriate validation.
- Include appropriate tests.
- Avoid unnecessary changes.
- Be ready for review and integration.

---

# Final Instruction

StudyOS is a long-term software project.

Prioritize correctness, consistency, maintainability and reliable integration over generating large amounts of code quickly.

Follow the repository documentation.

Work only within the assigned scope.

Report assumptions and limitations honestly.

The project lead has final authority over all architectural, product and integration decisions.

**End of CLAUDE.md**