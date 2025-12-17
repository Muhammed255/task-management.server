# Collab-Flow Task Management Server

A comprehensive project management application backend built with NestJS to handle projects with their tasks, notifications for deadlines, defining risky projects criteria, resource allocation, and budget overview.

## Features

- **Project Management**: Create and manage projects with associated tasks
- **Task Tracking**: Handle tasks with deadline notifications
- **Risk Assessment**: Define and track risky projects based on custom criteria
- **Resource Allocation**: Manage and allocate resources across projects
- **Budget Overview**: Track and monitor project budgets

## API Documentation

The API is documented using Swagger, and it can be accessed at `/task-management/docs/v1` when the server is running.

### API Endpoints

Here is a summary of the available API endpoints:

#### Users

-   `POST /users`
    -   **Description**: Creates a new user.
    -   **Request Body**: `CreateUserDto`
    -   **Response**: `UserDto`

#### Tasks

-   `POST /tasks`
    -   **Description**: Creates a new task.
    -   **Request Body**: `CreateTaskDto`
    -   **Response**: `TaskDto`

#### Task Managers

-   `POST /task-managers`
    -   **Description**: Creates a new task manager.
    -   **Authentication**: Requires JWT token.
    -   **Request Body**: `CreateTaskManagerDto`
    -   **Response**: `TaskManagerDto`
-   `GET /task-managers/:id`
    -   **Description**: Retrieves a task manager by its ID.
    -   **Authentication**: Requires JWT token.
    -   **Parameters**: `id` (number)
    -   **Response**: `TaskManagerDto`

## Next Steps - API Implementation

The following endpoints need to be implemented to complete the project management features:

### 1. Authentication & Authorization

-   `POST /auth/register` - User registration
-   `POST /auth/login` - User login (returns JWT token)
-   `POST /auth/logout` - User logout
-   `GET /auth/profile` - Get current user profile
-   `PUT /auth/profile` - Update user profile

### 2. Project Management

-   `POST /projects` - Create a new project
-   `GET /projects` - Get all projects (with pagination and filters)
-   `GET /projects/:id` - Get project by ID
-   `PUT /projects/:id` - Update project details
-   `DELETE /projects/:id` - Delete a project
-   `GET /projects/:id/tasks` - Get all tasks for a specific project
-   `GET /projects/:id/budget` - Get budget overview for a project
-   `PUT /projects/:id/budget` - Update project budget
-   `GET /projects/risky` - Get all risky projects based on criteria

### 3. Task Management (Extended)

-   `GET /tasks` - Get all tasks (with pagination and filters)
-   `GET /tasks/:id` - Get task by ID
-   `PUT /tasks/:id` - Update task details
-   `DELETE /tasks/:id` - Delete a task
-   `PUT /tasks/:id/assign` - Assign task to a user
-   `PUT /tasks/:id/status` - Update task status
-   `GET /tasks/overdue` - Get all overdue tasks
-   `GET /tasks/upcoming` - Get tasks with upcoming deadlines

### 4. Notifications

-   `GET /notifications` - Get all notifications for current user
-   `GET /notifications/unread` - Get unread notifications
-   `PUT /notifications/:id/read` - Mark notification as read
-   `PUT /notifications/read-all` - Mark all notifications as read
-   `DELETE /notifications/:id` - Delete a notification

### 5. Resource Allocation

-   `POST /resources` - Create a new resource
-   `GET /resources` - Get all resources
-   `GET /resources/:id` - Get resource by ID
-   `PUT /resources/:id` - Update resource details
-   `DELETE /resources/:id` - Delete a resource
-   `POST /projects/:id/resources` - Allocate resource to project
-   `GET /projects/:id/resources` - Get all resources allocated to a project
-   `DELETE /projects/:projectId/resources/:resourceId` - Remove resource from project
-   `GET /resources/availability` - Check resource availability

### 6. Risk Assessment

-   `POST /risk-criteria` - Define risk criteria
-   `GET /risk-criteria` - Get all risk criteria
-   `PUT /risk-criteria/:id` - Update risk criteria
-   `DELETE /risk-criteria/:id` - Delete risk criteria
-   `POST /projects/:id/risk-assessment` - Assess project risk
-   `GET /projects/:id/risk-assessment` - Get project risk assessment
-   `PUT /projects/:id/risk-level` - Update project risk level

### 7. Analytics & Reporting

-   `GET /analytics/projects` - Get project analytics
-   `GET /analytics/tasks` - Get task completion analytics
-   `GET /analytics/resources` - Get resource utilization analytics
-   `GET /analytics/budget` - Get budget analytics across projects
-   `GET /reports/project/:id` - Generate project report
-   `GET /reports/team-performance` - Generate team performance report

### 8. User Management (Extended)

-   `GET /users` - Get all users (admin only)
-   `GET /users/:id` - Get user by ID
-   `PUT /users/:id` - Update user details
-   `DELETE /users/:id` - Delete a user
-   `GET /users/:id/tasks` - Get all tasks assigned to a user
-   `GET /users/:id/projects` - Get all projects a user is part of

### 9. Task Manager (Extended)

-   `GET /task-managers` - Get all task managers
-   `PUT /task-managers/:id` - Update task manager details
-   `DELETE /task-managers/:id` - Delete a task manager
-   `POST /task-managers/:id/users` - Add user to task manager
-   `DELETE /task-managers/:managerId/users/:userId` - Remove user from task manager

## Installation

```bash
$ npm install
```

## Running the app

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Database Setup

```bash
# Start PostgreSQL database (Docker)
$ npm run start:dev:db

# Run migrations
$ npm run typeorm:migration:run

# Generate a new migration
$ npm run typeorm:migration:generate -- -n MigrationName
```

## Test

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=your_db_username
DB_PASSWORD=your_db_password
DB_NAME=collab_flow
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRATION=1h
```

## Architecture

- **Framework**: NestJS
- **Database**: PostgreSQL with TypeORM
- **Authentication**: JWT-based authentication using Passport
- **API Documentation**: Swagger UI at `/task-management/docs/v1`
- **API Versioning**: Global prefix `/task-management/api/v1`

## Project Structure

```
src/
├── config/              # Configuration files
├── core/                # Core utilities and scripts
├── database/            # Database entities
├── dto/                 # Data Transfer Objects
├── enum/                # Enumerations
├── modules/             # Feature modules
│   ├── task/
│   ├── task-manager/
│   └── user/
└── strategies/          # Authentication strategies
```

## License

This project is [UNLICENSED](LICENSE).
