School Management System — Brief Backend Implementation Plan

Goal
Build the smallest Java backend that supports a complete class-demo flow for the administrator, lecturer, and student, and can be tested locally before any deployment.

Recommended stack
- Java with Spring Boot, Maven, Spring Web, Spring Security, Bean Validation, and Spring Data JPA.
- A relational database: H2 for local development and tests; use a persistent hosted database if the selected deployment platform does not retain local files.
- JUnit 5 for unit and service tests; JaCoCo for statement and branch coverage.
- JSON REST endpoints under /api. Keep business rules in service classes so tests can exercise them without the browser.

Implementation order
1. Confirm the demo rules before coding: login identifier for all roles; direct student course registration versus an approval request; the official CA/exam weighting and grade bands; and when approved results become visible to students.
2. Create the Java project, database schema, and repeatable seed data. Seed active and deactivated accounts for each role, courses with assigned and unassigned lecturers, eligible and ineligible students, and published and unpublished results.
3. Implement sign-in, sign-out, current-user lookup, active-account checks, and server-side role permissions. Store password hashes only on the server. Enforce that students can access only their own records and lecturers only their assigned courses.
4. Implement the core academic flow: admin manages users, courses, lecturer assignments, registration and exam/result settings; students register for eligible courses and view their own courses; lecturers record attendance and marks, calculate grades, and submit results; admins approve/publish results.
5. Add only the supporting features that will be demonstrated: announcements, assignments, course materials, basic reports, or simulated fee payments. Do not connect a real payment gateway or email service for this demo. If file upload is tested, validate file type and configured size and store demo files in a controlled location.
6. Connect the existing frontend to the API through its shared data layer, replacing browser-only login and localStorage mutations with API calls. Keep frontend validation for usability, but repeat all important validation and authorization in the backend.
7. Publish an API contract or Postman collection and document the seeded demo accounts and reset procedure so another tester can repeat each scenario.

Minimum data records
Users and role-specific profiles; departments; courses and lecturer assignments; student enrollments; attendance sessions and records; marks and result status; exam slots; academic settings; announcements. Add assignment, material, tuition, payment, and audit records only when those workflows are in the agreed demo scope. Deactivate accounts instead of deleting linked academic history.

Testing plan
- Unit tests: mark validation, weighted total and grade-band boundaries, and course-registration rules.
- Integration tests: enrollment persists and appears in the student course list; attendance persists and appears in student attendance; lecturer submission followed by admin approval/publication makes results visible to that student.
- System and access tests: exercise successful and rejected journeys for all three roles, including duplicate enrollment, closed registration, unassigned-course access, invalid marks, incomplete results, and cross-student data access.
- Follow Session 2's 16-case test pack (5 unit, 3 integration, 6 system, 2 acceptance; include at least 4 non-functional cases). Follow Session 3 by adding 20 cases derived from equivalence partitions, boundary values, a decision table, and basis paths. Report statement and branch coverage separately.
- Run unit and integration tests locally with Maven. Run API tests with Postman and browser tests against the local frontend and backend. Deployment is needed only for remote testers or to assess the hosted environment; local execution is sufficient for most test work.

Deployment note
Start both applications locally and configure the frontend API base URL. Deploy only when the class needs access from outside the development machine/network. Before hosting, choose a persistent database and configure the allowed frontend origin and server-side secrets. Do not use real student data or production credentials in the demo.
