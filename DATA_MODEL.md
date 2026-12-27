# StudyOS — Data Model

**Document Version:** 1.0  
**Status:** Approved — V1 Data Model  
**Project:** StudyOS — Academic Life Management System  
**Database:** IndexedDB  
**Database Library:** Dexie.js  
**Validation:** Zod  
**Architecture:** Local-first, modular monolith

---

# 1. Purpose and Scope

This document defines the data structures, entities, relationships, ownership rules and integrity requirements for StudyOS V1.

It is the central reference for:

- Database implementation.
- Feature-module development.
- Repository interfaces.
- Application services.
- Data validation.
- Database migrations.
- Backup and restoration.
- Integration between independently developed modules.

All developers and AI coding assistants working on StudyOS must follow this document.

If an implementation requirement conflicts with this document, the conflict must be identified and resolved before changing the database design.

## 1.1 V1 Database Scope

StudyOS V1 is:

- A single-user application.
- Local-first.
- Offline-capable.
- Based on browser IndexedDB.
- Free from mandatory paid infrastructure.
- Designed with a storage abstraction that permits future synchronization.

V1 does not require authentication, user accounts or cloud storage.

---

# 2. Global Data Conventions

## 2.1 Entity Identifiers

Every persistent entity must have a stable unique identifier.

Requirements:

- Use UUIDs or another consistent globally unique ID strategy.
- Never use array positions as identifiers.
- Never use entity names as relationship identifiers.
- IDs must remain stable when records are renamed or moved.

## 2.2 Common Fields

Persistent entities should generally include:

| Field | Type | Purpose |
|---|---|---|
| id | string | Unique identifier |
| createdAt | timestamp | Creation time |
| updatedAt | timestamp | Last modification time |

Not every relationship record needs every common field. Keep records appropriately lightweight.

## 2.3 Date and Time Conventions

Use consistent date and time representations.

- Date-time values: ISO 8601 timestamps.
- Date-only values: `YYYY-MM-DD`.
- Duration: integer seconds.
- Store timestamps consistently in UTC.
- Use the user's configured timezone when displaying local dates and times.

Date-only values, such as examination dates, must not accidentally shift to another calendar date because of timezone conversion.

## 2.4 Enumerations

Use controlled values for fields such as:

- Status.
- Activity type.
- Resource type.
- Question type.
- Priority.
- Progress dimensions.

Avoid inconsistent free-text values for fields that require standardized behaviour.

## 2.5 Optional Fields

Fields that do not apply to every record must be optional.

For example:

- A video resource may have a URL and duration.
- A physical textbook may have a publisher and page count.
- A manual study session may have no external resource.

Do not make every possible field mandatory.

## 2.6 Deletion and Archiving

StudyOS must distinguish between:

- Permanent deletion.
- Archiving.
- Soft deletion.

Historical academic activity must not disappear because a related subject, topic or resource is removed.

Use explicit dependency and deletion rules.

---

# 3. Academic Structure

## 3.1 AcademicYear

Represents an academic year or study period.

Fields:

- id
- name
- startDate
- endDate
- status

A user may have multiple academic years.

## 3.2 Subject

Represents a school subject or independent learning subject.

Fields:

- id
- academicYearId (optional)
- name
- shortName
- description
- color
- sortOrder
- status
- createdAt
- updatedAt

Examples:

- Physics
- Chemistry
- Mathematics
- Higher Mathematics
- Biology
- ICT

Subjects must be independently manageable.

## 3.3 AcademicUnit

Represents a unit, chapter or other organizational grouping.

Fields:

- id
- subjectId
- parentId (optional)
- title
- description
- sortOrder
- status

A subject may contain multiple units.

Nested units are permitted where required.

## 3.4 Topic

Represents an individual topic or subtopic.

Fields:

- id
- subjectId
- academicUnitId (optional)
- parentTopicId (optional)
- title
- description
- learningObjectives
- priority
- estimatedDurationSeconds (optional)
- sortOrder
- status
- createdAt
- updatedAt

Topics must support multiple nesting levels.

A topic must remain individually identifiable when moved to another parent.

Topic hierarchy must not prevent independent progress tracking.

## 3.5 Academic Relationships

- An academic year may contain multiple subjects.
- A subject may contain multiple academic units.
- A subject may contain multiple topics.
- An academic unit may contain multiple topics.
- A topic may contain multiple subtopics.

A topic must belong to one subject, even if it has no academic unit.

---

# 4. Learning Resources

## 4.1 Resource

Represents a learning resource.

Fields:

- id
- title
- resourceType
- description
- provider
- author
- publisher (optional)
- url (optional)
- startDate (optional)
- completionDate (optional)
- status
- rating (optional)
- notes
- createdAt
- updatedAt

Supported resource types:

- Course
- Class
- YouTubeChannel
- YouTubePlaylist
- Video
- Textbook
- ReferenceBook
- PDF
- Website
- Article
- LectureNotes
- Other

A resource may be connected to multiple topics.

## 4.2 ResourceItem

Represents an individual component of a resource.

Examples:

- Course module.
- Course lesson.
- Playlist video.
- Book chapter.
- Reading section.
- PDF section.
- Individual video.

Fields:

- id
- resourceId
- parentItemId (optional)
- title
- itemType
- sortOrder
- estimatedDurationSeconds (optional)
- totalDurationSeconds (optional)
- pageStart (optional)
- pageEnd (optional)
- url (optional)
- status
- createdAt
- updatedAt

ResourceItem must support hierarchical organization.

## 4.3 ResourceProgress

Stores the user's progress through a resource or resource item.

Fields:

- id
- resourceId
- resourceItemId (optional)
- trackingMethod
- status
- progressValue
- progressUnit (optional)
- startedAt (optional)
- completedAt (optional)
- lastAccessedAt (optional)
- notes
- updatedAt

Supported tracking methods:

- ItemBased
- PageBased
- DurationBased
- PercentageBased
- Manual

Examples:

**Online course**
- Module completion.
- Lesson completion.

**YouTube playlist**
- Individual video completion.
- Watch progress.

**Textbook**
- Chapter completion.
- Pages read.

**PDF**
- Section completion.
- Page progress.

Users must be able to track an entire resource without creating individual ResourceItems.

Progress must be calculated according to the selected tracking method.

## 4.4 TopicResource

Connects resources to academic topics.

Fields:

- id
- topicId
- resourceId
- resourceItemId (optional)
- relationshipType
- notes
- createdAt

This is a many-to-many relationship.

One topic can have multiple resources.

One resource can support multiple topics.

A resource item can be associated with a specific topic when necessary.

---

# 5. Planning and Scheduling

## 5.1 StudyPlan

Represents a planned study activity.

Fields:

- id
- title
- description
- activityType
- scheduledStart
- scheduledEnd
- status
- priority
- recurrenceRule (optional)
- createdAt
- updatedAt

A planned activity is not evidence that studying actually occurred.

## 5.2 StudyPlanTopic

Connects planned activities to topics.

Fields:

- id
- studyPlanId
- topicId

## 5.3 StudyPlanResource

Connects planned activities to learning resources.

Fields:

- id
- studyPlanId
- resourceId
- resourceItemId (optional)

## 5.4 CalendarEvent

Represents an event in the calendar.

Fields:

- id
- title
- description
- eventType
- startDateTime
- endDateTime
- recurrenceRule (optional)
- reminderConfiguration (optional)
- status
- createdAt
- updatedAt

Examples:

- School classes.
- Coaching classes.
- Examinations.
- Personal study commitments.
- Academic deadlines.

Calendar events must remain distinct from completed study sessions.

---

# 6. Study Sessions and Activity Segments

This section defines the central study activity model.

## 6.1 StudySession

Represents one overall study period.

Fields:

- id
- title
- startTime
- endTime (optional)
- durationSeconds
- recordingMethod
- status
- notes
- createdAt
- updatedAt

Recording methods:

- Timer
- Manual

A StudySession may contain multiple activity segments.

## 6.2 StudySessionSegment

Represents one distinct activity within a study session.

Fields:

- id
- studySessionId
- subjectId (optional)
- topicId (optional)
- resourceId (optional)
- resourceItemId (optional)
- activityType
- startTime
- endTime
- durationSeconds
- notes
- outcome
- createdAt
- updatedAt

Supported activity types include:

- Lecture
- Reading
- NoteTaking
- Practice
- Revision
- ProblemSolving
- Research
- Memorization
- Other

Example:

One 90-minute study session:

| Segment | Subject | Activity | Duration |
|---|---|---|---|
| 1 | Physics | Lecture | 40 minutes |
| 2 | Mathematics | Problem solving | 30 minutes |
| 3 | Biology | Revision | 20 minutes |

The session can contain multiple subjects, topics, resources and activity types.

## 6.3 Session Recording

StudyOS must support:

- Starting a timer.
- Pausing a timer.
- Resuming a timer.
- Finishing a session.
- Creating multiple segments.
- Manually entering previous sessions.
- Editing manually entered records.
- Recording sessions without a timer.

Timer-based and manually entered sessions must use the same underlying data structure.

An active timer must be recoverable after a page refresh or browser restart where possible.

## 6.4 ReadingSession Integration

Reading sessions are defined separately in the Reading module.

A ReadingSession may:

- Be recorded independently.
- Be linked to an existing StudySession.
- Be created from an active StudySession.

A linked reading session must not be counted twice in study-time analytics.

The relationship between ReadingSession and StudySession must be explicit.

## 6.5 Time Calculation Rules

1. Segment durations are the primary source of study-time analytics when segments exist.
2. The overall StudySession duration must not be added to its segment durations.
3. Overlapping segments must not inflate total study time.
4. Editing a segment must update relevant calculated summaries.
5. A session without segments may use its manually recorded overall duration.
6. Paused time must not count as active study time.
7. Calculated durations must be validated against start and end times.
8. Linked reading activity must be counted only once.

---

# 7. Academic Progress

## 7.1 TopicProgress

Represents the current progress state of an academic topic.

Fields:

- id
- topicId
- coverageStatus
- learningStatus
- practiceStatus
- revisionStatus
- masteryStatus
- updatedAt

The five progress dimensions must remain independent.

### Coverage

Tracks whether the topic has been covered.

### Learning

Tracks understanding and learning progress.

### Practice

Tracks practice and question-solving progress.

### Revision

Tracks revision activity and readiness.

### Mastery

Tracks the user's demonstrated mastery of the topic.

Each dimension must have clearly defined allowed statuses.

## 7.2 ProgressHistory

Records changes in topic progress.

Fields:

- id
- topicId
- dimension
- previousValue
- newValue
- changedAt
- sourceType
- sourceId (optional)
- notes (optional)

Progress history must preserve previous changes.

## 7.3 Hybrid Progress Management

StudyOS uses a hybrid progress system.

- Activities may generate progress suggestions.
- Users can accept suggestions.
- Users can reject suggestions.
- Users can manually modify progress.
- Activities must not silently overwrite user decisions.
- Mastery must never be automatically established merely because a lecture or resource was completed.

Mastery requires explicit assessment or user confirmation.

## 7.4 Progress Calculation

Progress calculations belong in application/domain services.

The database stores current progress and relevant history.

Dashboard percentages and summaries may be calculated from underlying records.

Any cached calculated values must be reproducible.

---

# 8. Revision System

## 8.1 RevisionConfiguration

Stores revision preferences.

Fields:

- id
- name
- schedulingMethod
- initialInterval
- intervalSettings
- successThreshold (optional)
- isDefault
- createdAt
- updatedAt

Users must be able to configure their preferred revision approach.

## 8.2 RevisionSchedule

Represents the current scheduling state for a topic.

Fields:

- id
- topicId
- configurationId
- nextRevisionDate
- currentInterval
- consecutiveSuccessfulReviews
- lastReviewedAt (optional)
- status
- createdAt
- updatedAt

## 8.3 RevisionInstance

Represents one scheduled revision occurrence.

Fields:

- id
- revisionScheduleId
- scheduledDate
- status
- completedAt (optional)
- createdAt
- updatedAt

Statuses may include:

- Upcoming
- Due
- Overdue
- Completed
- Rescheduled
- Cancelled

## 8.4 RevisionResult

Represents the outcome of a completed revision.

Fields:

- id
- revisionInstanceId
- recallRating
- notes
- durationSeconds
- completedAt
- createdAt

Recall ratings must use a standardized scale.

## 8.5 Adaptive Revision Scheduling

StudyOS must calculate suggested revision dates using an adaptive spaced-repetition system.

The algorithm may consider:

- Previous recall ratings.
- Previous revision dates.
- Consecutive successful reviews.
- Time elapsed since the previous review.
- Configured revision intervals.
- Missed or overdue revisions.

Users must be able to:

- Configure revision preferences.
- Manually reschedule revisions.
- Complete overdue revisions.
- View upcoming revisions.
- View overdue revisions.
- Inspect revision history.

Manual rescheduling must not erase previous revision records.

The scheduling algorithm must be implemented in a dedicated application/domain service, not inside UI components.

A scheduled revision and its completed result must remain separate records.

---

# 9. Practice and Question Bank

## 9.1 Question

Represents an individual practice question.

Fields:

- id
- subjectId
- topicId (optional)
- questionType
- questionText
- difficulty
- marks (optional)
- expectedAnswer (optional)
- explanation (optional)
- source (optional)
- tags
- createdAt
- updatedAt

Supported question types:

- MCQ
- Written
- Numerical
- ShortAnswer
- LongAnswer
- TrueFalse
- Other

Question content must support the appropriate answer format for its type.

## 9.2 PracticeSession

Represents one practice activity.

Fields:

- id
- title
- startedAt
- completedAt (optional)
- status
- totalMarks (optional)
- obtainedMarks (optional)
- durationSeconds
- notes
- createdAt
- updatedAt

A practice session may contain multiple question attempts.

## 9.3 QuestionAttempt

Represents one individual attempt at a question.

Fields:

- id
- practiceSessionId (optional)
- questionId
- submittedAnswer
- correctness
- obtainedMarks (optional)
- timeSpentSeconds (optional)
- errorCategory (optional)
- reflection (optional)
- attemptedAt
- createdAt

Each attempt must be stored separately.

Repeated attempts must not overwrite earlier attempts.

## 9.4 Wrong Answer Tracking

Wrong-answer information should be derived from QuestionAttempt records.

The system should support:

- Identifying incorrect attempts.
- Categorizing errors.
- Recording explanations.
- Adding personal reflections.
- Retrying questions.
- Tracking improvement over time.

Do not duplicate the same attempt in a separate wrong-answer table without a clear reason.

---

# 10. Assignments and Tasks

## 10.1 Task

Represents an assignment, homework item, deadline or personal academic task.

Fields:

- id
- title
- description
- taskType
- subjectId (optional)
- topicId (optional)
- dueDate (optional)
- priority
- status
- completedAt (optional)
- notes
- createdAt
- updatedAt

Task statuses:

- NotStarted
- InProgress
- Completed
- Cancelled

Overdue status should be calculated using the deadline and completion state.

Overdue status must not destructively replace the stored task status.

---

# 11. Examination System

## 11.1 Examination

Represents an examination or assessment event.

Fields:

- id
- name
- examinationType
- startDate
- endDate (optional)
- description
- status
- createdAt
- updatedAt

Examples:

- School examination.
- Model test.
- Mock examination.
- Olympiad.
- Practice examination.

## 11.2 ExaminationSubject

Represents a subject included in an examination.

Fields:

- id
- examinationId
- subjectId
- maximumMarks (optional)
- obtainedMarks (optional)
- durationMinutes (optional)
- examinationDate (optional)
- notes

## 11.3 ExaminationTopic

Connects examination coverage to academic topics.

Fields:

- id
- examinationSubjectId
- topicId

Examination results must remain separate from practice-session results.

---

# 12. Notes and Knowledge Vault

## 12.1 Note

Represents a note or knowledge item.

Fields:

- id
- title
- content
- noteType
- subjectId (optional)
- topicId (optional)
- tags
- isFavourite
- createdAt
- updatedAt

Note types may include:

- General
- Definition
- Explanation
- Formula
- Summary
- LectureNote
- Research
- Other

Notes should support structured content where necessary.

## 12.2 Flashcard

Represents a question-and-answer learning card.

Fields:

- id
- front
- back
- subjectId (optional)
- topicId (optional)
- tags
- difficulty
- createdAt
- updatedAt

## 12.3 FlashcardReview

Represents one flashcard review event.

Fields:

- id
- flashcardId
- recallRating
- reviewedAt
- nextReviewDate (optional)

Review history must be preserved independently of the flashcard.

---

# 13. Book Reading

## 13.1 Book

Represents a physical or digital book.

Fields:

- id
- title
- author
- publisher (optional)
- totalPages (optional)
- startDate (optional)
- completionDate (optional)
- status
- notes
- createdAt
- updatedAt

## 13.2 ReadingSession

Represents one reading activity.

Fields:

- id
- bookId
- studySessionId (optional)
- startTime
- endTime
- startPage (optional)
- endPage (optional)
- durationSeconds
- notes
- createdAt
- updatedAt

A ReadingSession may be independent or linked to a StudySession.

The application must prevent duplicate time calculations when both records are connected.

## 13.3 Reading Progress

Reading progress may be calculated from:

- Completed pages.
- Completed chapters.
- Reading sessions.
- Total book pages.

Users must be able to record reading progress manually when exact page tracking is unnecessary.

---

# 14. Notifications and Reminders

## 14.1 Reminder

Represents a scheduled reminder.

Fields:

- id
- title
- description
- reminderType
- scheduledAt
- relatedEntityType (optional)
- relatedEntityId (optional)
- status
- createdAt
- updatedAt

Examples:

- Study reminder.
- Assignment deadline.
- Revision reminder.
- Examination reminder.
- Reading reminder.

Notifications must respect browser and device capabilities.

The application must not assume that browser notifications are always permitted or available.

---

# 15. User Settings

## 15.1 UserSettings

Stores local application preferences.

Fields:

- id
- theme
- dateFormat
- timeFormat
- timezone
- defaultStudyGoal
- notificationPreferences
- revisionPreferences
- dashboardPreferences
- createdAt
- updatedAt

V1 is a single-user application.

UserSettings must not introduce an unnecessary authentication or user-account system.

---

# 16. Entity Relationships

The following relationships define the primary database structure.

## Academic Structure

- AcademicYear → Subjects.
- Subject → AcademicUnits.
- Subject → Topics.
- AcademicUnit → Topics.
- Topic → Subtopics.

## Resources

- Resource → ResourceItems.
- Resource → ResourceProgress.
- ResourceItem → ResourceProgress.
- Topic ↔ Resources through TopicResource.

## Planning

- StudyPlan ↔ Topics through StudyPlanTopic.
- StudyPlan ↔ Resources through StudyPlanResource.
- CalendarEvent exists independently of completed study activity.

## Study Sessions

- StudySession → StudySessionSegments.
- StudySessionSegment → Subject (optional).
- StudySessionSegment → Topic (optional).
- StudySessionSegment → Resource (optional).
- StudySessionSegment → ResourceItem (optional).
- StudySession ↔ ReadingSession through an optional explicit relationship.

## Progress

- Topic → TopicProgress.
- Topic → ProgressHistory.

## Revision

- Topic → RevisionSchedule.
- RevisionSchedule → RevisionInstances.
- RevisionInstance → RevisionResult.

## Practice

- Question → QuestionAttempts.
- PracticeSession → QuestionAttempts.

## Examinations

- Examination → ExaminationSubjects.
- ExaminationSubject ↔ Topics through ExaminationTopic.

## Notes

- Subject → Notes.
- Topic → Notes.
- Flashcard → FlashcardReviews.

## Reading

- Book → ReadingSessions.

---

# 17. Data Ownership by Feature Module

Each feature module must have clearly defined ownership of its persistent entities.

| Module | Owned entities |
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
| Notes | Note, Flashcard, FlashcardReview |
| Reading | Book, ReadingSession |
| Notifications | Reminder |
| Settings | UserSettings |

A feature module must not directly modify another module's owned data.

Cross-module operations must use approved repository interfaces or application-service contracts.

---

# 18. IndexedDB and Dexie Implementation Requirements

The logical entities in this document must be implemented as appropriate IndexedDB object stores through Dexie.js.

The implementation must define:

- Object-store names.
- Primary keys.
- Indexed fields.
- Compound indexes where necessary.
- Unique constraints where appropriate.
- Relationship lookup strategies.

Important lookup fields will generally include:

- subjectId
- academicYearId
- parentId
- parentTopicId
- resourceId
- resourceItemId
- topicId
- studySessionId
- revisionScheduleId
- revisionInstanceId
- practiceSessionId
- questionId
- examinationId
- bookId
- scheduledDate
- createdAt

These are logical indexing requirements, not a requirement to index every field.

Indexes must be selected based on actual query patterns and performance needs.

## 18.1 Transactions

Operations involving multiple related records should use Dexie transactions.

Examples:

- Creating a study session with segments.
- Deleting or archiving a topic.
- Importing related academic records.
- Completing a revision and updating its schedule.
- Restoring a backup.

A partially completed multi-record operation must not leave inconsistent data.

---

# 19. Database Integrity Rules

The following rules are mandatory:

1. Every persistent entity must have a stable unique identifier.
2. Every relationship must reference a valid record or an explicitly archived reference.
3. A topic must belong to a valid subject.
4. A ResourceItem must belong to a valid Resource.
5. A StudySessionSegment must belong to a valid StudySession.
6. A StudySession may contain multiple segments.
7. Historical study, revision, practice and progress records must not be silently overwritten.
8. Linked ReadingSession records must not cause duplicate study-time calculations.
9. Overlapping activity segments must not inflate study-time totals.
10. Progress suggestions must not silently overwrite user decisions.
11. Revision rescheduling must preserve completed revision history.
12. Repeated question attempts must remain separate records.
13. Deletion must follow explicit dependency rules.
14. Historical records must remain understandable after related records are archived.
15. Imported records must pass schema validation.
16. Database schema changes must be versioned.
17. Migrations must preserve existing user data wherever possible.
18. Calculated summaries must be reproducible from their underlying records.
19. Resource progress must respect the selected tracking method.
20. Date and time calculations must respect the defined timezone conventions.

---

# 20. Data Validation

Use Zod schemas to validate data at appropriate boundaries.

Validation must cover:

- Required fields.
- Correct data types.
- Valid enumerations.
- Valid dates and durations.
- Relationship identifiers.
- Numeric ranges.
- Resource-specific progress values.
- Revision ratings.
- Question and examination marks.

Validation must be shared where appropriate rather than independently reimplemented by every feature.

Invalid imported data must be reported clearly.

The system must not silently accept corrupted relationships.

---

# 21. Database Migrations

Database schema changes must use Dexie versioned migrations.

Requirements:

1. Every released schema change must have a version.
2. Migrations must be deterministic.
3. Migrations must preserve existing user data wherever possible.
4. Migration failures must not silently destroy the previous database.
5. New fields should use safe defaults or remain optional when appropriate.
6. Destructive migrations require explicit justification and safeguards.
7. Migration behaviour must be tested.

Developers must not directly modify an existing production schema without updating the migration strategy.

---

# 22. Backup, Export and Restoration

StudyOS must provide reliable user-controlled data portability.

## 22.1 JSON Backup

The backup must include:

- All supported entities.
- Relationship records.
- User settings.
- Schema version.
- Export timestamp.
- Backup format version.

## 22.2 Restoration

Restoration must:

- Validate the backup structure.
- Check schema compatibility.
- Preserve relationships.
- Handle duplicate identifiers safely.
- Report invalid or unsupported records.
- Avoid leaving partially restored data.
- Use transactions where possible.

## 22.3 CSV Export

Where appropriate, users should be able to export structured data such as:

- Subjects.
- Topics.
- Study sessions.
- Study activity segments.
- Revision history.
- Practice history.
- Examination results.
- Reading history.

CSV export must preserve useful relationships through identifiers or clear references.

---

# 23. Historical Data and Archiving

StudyOS must preserve meaningful academic history.

Examples:

- Completed study sessions.
- Previous topic progress.
- Revision results.
- Question attempts.
- Examination results.
- Reading sessions.

Archiving a subject, topic or resource must not automatically erase its historical activity.

When an entity is archived:

- Its historical records should remain available.
- Its archived state should be identifiable.
- New activities should follow the relevant application rules.
- Historical reports should continue to work where possible.

Permanent deletion must be an explicit operation with appropriate dependency handling.

---

# 24. Calculated Data and Analytics

Not every displayed value requires its own database entity.

Examples of calculated values:

- Total study time.
- Daily study time.
- Subject-wise study time.
- Weekly study totals.
- Resource completion percentage.
- Topic completion summaries.
- Revision completion rate.
- Practice accuracy.
- Reading progress.
- Examination performance summaries.

These should generally be calculated from their underlying records.

Caching may be introduced for performance, but cached values must be reproducible.

Analytics must avoid double-counting:

- StudySession and its segments.
- Linked reading sessions.
- Repeated references to the same activity.
- Overlapping time intervals.

---

# 25. Future Compatibility

The V1 data model should remain suitable for future improvements, including:

- Cloud synchronization.
- Multiple devices.
- Additional academic programmes.
- Advanced spaced-repetition algorithms.
- More resource types.
- Additional question types.
- Advanced analytics.
- Custom academic structures.
- Richer notes and attachments.
- Optional multi-user support in a future version.

Future compatibility must not unnecessarily complicate V1.

Do not implement future infrastructure before it is required.

---

# 26. Implementation Rules for Developers and AI Contributors

All developers and AI coding assistants must follow these rules:

1. Read this document before implementing database-related features.
2. Do not independently invent alternative entity structures.
3. Do not duplicate an existing entity under another name.
4. Do not create unnecessary database tables.
5. Do not directly access another feature module's internal database implementation.
6. Use approved repository interfaces and application services.
7. Keep database operations separate from UI components.
8. Use Zod validation at appropriate boundaries.
9. Add or update tests when changing data structures.
10. Update migrations whenever the persistent schema changes.
11. Document any proposed deviation before implementing it.
12. Preserve backward compatibility where practical.

---

# 27. Definition of Completion

The V1 data model is considered implemented when:

- All required entities have defined TypeScript types.
- All persistent entities have appropriate identifiers.
- Relationships are implemented correctly.
- Dexie object stores and indexes are defined.
- Zod validation schemas are available.
- Repository interfaces are established.
- Database migrations are implemented.
- Transactions protect multi-record operations.
- Historical records are preserved.
- Study-session segments work correctly.
- Reading integration avoids duplicate time calculations.
- Progress dimensions remain independent.
- Revision scheduling preserves history.
- Backup and restoration are validated.
- Database tests cover critical relationships and operations.

---

**End of StudyOS Data Model — Version 1.0**