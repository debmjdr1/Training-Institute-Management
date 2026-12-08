# Training Institute Course and Batch Management System

A full-stack application to manage the operational lifecycle of classroom
training batches: courses, trainers, students, batches and enrolments.

- **Frontend:** Angular 17 (standalone components, Router with lazy loading, reactive forms, HttpClient services)
- **Backend:** Spring Boot 3.3 (REST controllers, service layer, Spring Data JPA)
- **Database:** MySQL 8 (InnoDB, foreign keys, unique constraints)
- **Additional feature:** Google Maps venue view on the batch detail page

---

## 1. Prerequisites

| Tool | Version |
| --- | --- |
| JDK | 17 or higher |
| Maven | 3.9+ (or use the bundled `mvnw` if you add it) |
| Node.js | 18 or 20 LTS |
| Angular CLI | 17 (`npm i -g @angular/cli@17`, optional) |
| MySQL | 8.x |

---

## 2. Database setup

Option A — let Hibernate create the tables (simplest):

1. Start MySQL and create the schema (or let the app create it):
   ```sql
   CREATE DATABASE training_institute;
   ```
2. Leave `spring.jpa.hibernate.ddl-auto=update` in `application.properties`.
3. (Optional) Load sample data:
   ```bash
   mysql -u root -p training_institute < database/data.sql
   ```

Option B — use the hand-written schema:

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/data.sql
```
Then set `spring.jpa.hibernate.ddl-auto=validate` in `application.properties`.

---

## 3. Run the backend

Set the database credentials as environment variables (do **not** hard-code a
real password):

```bash
# Linux / macOS
export DB_USERNAME=root
export DB_PASSWORD=yourpassword

# Windows PowerShell
$env:DB_USERNAME="root"
$env:DB_PASSWORD="yourpassword"
```

Then start the API:

```bash
cd backend
mvn spring-boot:run
```

The API runs on `http://localhost:8080`. Base path: `http://localhost:8080/api`.

---

## 4. Run the frontend

```bash
cd frontend
npm install
npm start      # or: ng serve
```

The app runs on `http://localhost:4200` and calls the backend at
`http://localhost:8080/api` (configured in `src/environments/environment.ts`).

### Google Maps (additional feature)

The batch detail page shows the batch venue on a Google Map. By default it uses
the keyless `maps.google.com` embed, so **no API key is required**. To use the
official Google Maps Embed API instead, put your key in
`src/environments/environment.ts` (`googleMapsApiKey`).

---

## 5. REST API summary

Base path: `/api`

| Resource | Endpoints |
| --- | --- |
| Courses | `GET /courses`, `GET /courses/{id}`, `POST /courses`, `PUT /courses/{id}`, `DELETE /courses/{id}`, `PATCH /courses/{id}/deactivate` |
| Trainers | `GET /trainers`, `GET /trainers/{id}`, `POST /trainers`, `PUT /trainers/{id}`, `DELETE /trainers/{id}`, `PATCH /trainers/{id}/deactivate` |
| Students | `GET /students`, `GET /students/{id}`, `POST /students`, `PUT /students/{id}`, `DELETE /students/{id}`, `PATCH /students/{id}/deactivate` |
| Batches | `GET /batches`, `GET /batches/{id}`, `POST /batches`, `PUT /batches/{id}`, `DELETE /batches/{id}`, `PATCH /batches/{id}/cancel`, `GET /batches/{id}/roster`, `GET /batches/{id}/summary` |
| Enrolments | `GET /enrolments`, `GET /enrolments/{id}`, `POST /enrolments`, `PUT /enrolments/{id}/attendance`, `PATCH /enrolments/{id}/withdraw`, `PATCH /enrolments/{id}/complete`, `DELETE /enrolments/{id}` |
| Dashboard | `GET /dashboard` |

All list endpoints accept an optional `?search=` query parameter.
Import `postman/Training-Institute.postman_collection.json` into Postman to try
them, including the invalid-input and full-batch cases.

---

## 6. Business rules (enforced in the service layer)

- A student may hold only **one active enrolment** (ENROLLED or WAITLISTED) per
  batch. Enforced in code and by a database unique key on
  `(student_id, batch_id, active_flag)`.
- Enrolment checks capacity under a row lock. A full batch returns **409**
  unless `waitlistIfFull=true`, which places the student on the waitlist.
- Withdrawing an ENROLLED student frees the seat and promotes the first
  waitlisted student automatically.
- A course, trainer or student with dependants cannot be deleted (**409**);
  deactivate it instead. A batch with enrolments is cancelled, not deleted.
- A batch cannot be scheduled with an inactive course or trainer (**422**), or
  with an end date before the start date.
- Capacity cannot be lowered below the current enrolled count (**409**).

### Error shape

Every error returns the same JSON:

```json
{
  "timestamp": "2026-12-06T10:15:30",
  "status": 409,
  "error": "Conflict",
  "message": "Batch is full (capacity 3). Resubmit with waitlistIfFull=true ...",
  "path": "/api/enrolments",
  "fieldErrors": { "fieldName": "message (only for 400 validation errors)" }
}
```

---

## 7. Project structure

```
training-institute/
  backend/     Spring Boot app (controller / service / repository / entity / dto / exception / config)
  frontend/    Angular app (core / shared / features)
  database/    schema.sql, data.sql
  postman/     Postman collection
  docs/        (screenshots, report)
```

---

## 8. How this maps to the evaluation rubric

| Rubric item | Where |
| --- | --- |
| All entities with CRUD (10) | Five entities (Course, Trainer, Student, Batch, Enrolment), full CRUD controllers/services, with status/deactivate rules |
| Form-level validation (5) | Angular reactive forms with `Validators`; backend bean validation with field-level messages |
| Angular ↔ backend integration (5) | Typed `HttpClient` services in `core/services`, error interceptor, live MySQL persistence |
| Routing (5) | `app.routes.ts` with lazy `loadChildren` / `loadComponent`; route params (`/batches/:id`) |
| Additional feature (5) | Google Maps venue view on the batch detail page |

---

## 9. Notes

- No passwords or secrets are committed. The DB password is read from the
  `DB_PASSWORD` environment variable.
- `node_modules/` and `target/` are excluded via `.gitignore`; run
  `npm install` and `mvn` to rebuild.
