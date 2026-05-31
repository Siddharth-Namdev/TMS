# Aegis Capital Transaction Management System

Production-oriented full-stack Transaction Management System for Aegis Capital.

## Stack

- Backend: Spring Boot 3, Spring Security, Spring Data JPA, Hibernate, MySQL, JWT, Lombok, Springdoc OpenAPI
- Frontend: React, Vite, React Router, Tailwind CSS
- Database: MySQL with Hibernate-managed table creation from `@Table`-annotated entities

## Project Layout

```text
aegis-capital-tms/
  backend/
  frontend/
  database/
```

## Backend Setup

1. Create a MySQL database user or use an existing one.
2. Update `backend/src/main/resources/application.properties` if your MySQL credentials differ.
3. Start the backend:

```bash
cd backend
mvn spring-boot:run
```

Hibernate is configured with `spring.jpa.hibernate.ddl-auto=update`, so the application creates and updates tables from the entity mappings and their `@Table` names automatically.

Swagger UI:

```text
http://localhost:8080/swagger-ui.html
```

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Default frontend URL:

```text
http://localhost:5173
```

## Database Script

`database/schema.sql` contains the equivalent MySQL DDL for review or controlled environments. It is not required for local startup when Hibernate `ddl-auto=update` is enabled.

## Security Notes

- Passwords and transaction PINs are hashed with BCrypt.
- JWT protects all endpoints except `/api/auth/**` and Swagger/OpenAPI resources.
- Financial operations are transactional and use optimistic locking through `Account.version`.
- Failed PIN attempts and critical security events are recorded in audit logs.
