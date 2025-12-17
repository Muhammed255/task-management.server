# Next Implementation Steps

This document outlines the immediate next steps to complete the Collab-Flow Task Management Server implementation.

## Current Status ✅

- ✅ All entities created and relationships defined
- ✅ All DTOs created with validation decorators
- ✅ TypeScript strict mode enabled
- ✅ ESLint configuration fixed
- ✅ Database indexes and unique constraints added
- ✅ Basic modules (User, Task, TaskManager) partially implemented
- ✅ **Project Module** - Complete CRUD + Budget management (8 endpoints)
- ✅ **Resource Module** - Complete CRUD + Resource allocation (9 endpoints)
- ✅ **Notification Module** - User notifications system (5 endpoints)
- ✅ **Risk Management Module** - Criteria + Assessment + Auto risk level calculation (9 endpoints)
- ✅ **Authentication Module** - Register, login, profile management, password changes (6 endpoints)
- ✅ **Task Module (Extended)** - Complete CRUD + filters + assignment + status updates (10 endpoints)
- ✅ JWT authentication strategy configured
- ✅ Swagger documentation setup
- ✅ Password hashing with bcrypt
- ✅ User entity extended with firstName/lastName fields

**Total API Endpoints Implemented: 47**

## Modules Implemented

### ✅ Authentication Module (6 endpoints)
- User registration with email/username uniqueness check
- Login with JWT token generation
- Get user profile
- Update profile
- Change password
- Logout endpoint
- **Files**: `src/modules/auth/` (module, service, controller), `src/dto/auth.dto.ts`

### ✅ Task Module - Extended (10 endpoints)
- Complete CRUD operations (Create, Get All, Get by ID, Update, Delete)
- Advanced filtering (status, user, project, overdue, upcoming)
- Task assignment to users
- Status updates
- Overdue tasks query
- Upcoming tasks query (configurable days ahead)
- Project linking
- **Files**: `src/modules/task/` (module, service, controller), `src/dto/task.dto.ts`

### ✅ Project Module (8 endpoints)
- All CRUD operations
- Budget management (add, retrieve)
- Risky projects filtering
- User-based filtering
- **Files**: `src/modules/project/` (module, service, controller)

### ✅ Resource Module (9 endpoints)
- Complete CRUD for resources
- Resource allocation to projects
- Availability checking
- Quantity validation
- **Files**: `src/modules/resource/` (module, service, controller)

### ✅ Notification Module (5 endpoints)
- User notifications CRUD
- Unread notifications filtering
- Mark as read (single/all)
- Helper methods for specific notification types
- **Files**: `src/modules/notification/` (module, service, controller)

### ✅ Risk Management Module (9 endpoints)
- Risk criteria management (CRUD)
- Risk assessments (create, update, retrieve)
- Automatic project risk level calculation
- Weighted score averaging
- **Files**: `src/modules/risk/` (module, service, controller)

## Remaining Next Steps

### Priority 1: Finalize Database Setup

First, ensure all new entities are included in the TypeORM configuration in `src/app.module.ts`. The `Analytics` entity is still pending, but the others should be added.
```typescript
TypeOrmModule.forRoot({
  ...configService.getTypeOrmConfig(),
  entities: [
    User,
    Project,
    Task,
    TaskManager,
    Resource,
    ProjectResource,
    ProjectBudget,
    RiskCriteria,
    RiskAssessment,
    Notification,
    // Analytics, // Add once the module is created
    FreePlan,
    PremiumPlan,
    PremiumFeature,
  ],
}),
```

### 2. Generate and Run Database Migrations

**IMPORTANT**: Before generating migrations, ensure no duplicate data exists for unique constraints (email, username, task manager names).

```bash
# Generate migration for all new entities with indexes
npm run typeorm:migration:generate -- -n AddProjectManagementEntitiesWithIndexes

# Run the migration
npm run typeorm:migration:run
```

**Note**: See `DATABASE_INDEXES.md` for details on all indexes and constraints added.

### 3. Create Project Module (Priority 1)

Create the following files in `src/modules/project/`:

#### `project.module.ts`
```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Project } from 'src/database/entity/project.entity';
import { ProjectBudget } from 'src/database/entity/project-budget.entity';
import { ProjectController } from './project.controller';
import { ProjectService } from './project.service';

@Module({
  imports: [TypeOrmModule.forFeature([Project, ProjectBudget])],
  controllers: [ProjectController],
  providers: [ProjectService],
  exports: [ProjectService],
})
export class ProjectModule {}
```

#### `project.service.ts`
Implement the following methods:
- `createProject(createProjectDto: CreateProjectDto): Promise<ProjectDto>`
- `getAllProjects(userId: number, filters?): Promise<ProjectDto[]>`
- `getProjectById(id: number): Promise<ProjectDto>`
- `updateProject(id: number, updateProjectDto: UpdateProjectDto): Promise<ProjectDto>`
- `deleteProject(id: number): Promise<void>`
- `getProjectBudget(id: number): Promise<ProjectBudgetDto[]>`
- `updateProjectBudget(projectId: number, budgetDto: CreateProjectBudgetDto): Promise<ProjectBudgetDto>`
- `getRiskyProjects(): Promise<ProjectDto[]>`

#### `project.controller.ts`
Implement endpoints from README.md:
- `POST /projects`
- `GET /projects`
- `GET /projects/:id`
- `PUT /projects/:id`
- `DELETE /projects/:id`
- `GET /projects/:id/budget`
- `PUT /projects/:id/budget`
- `GET /projects/risky`

**Don't forget to:**
- Add `@UseGuards(JwtAuthGuard)` to protected routes
- Add `@ApiTags('Projects')` to the controller
- Add Swagger decorators to all endpoints

### 4. Create Resource Module (Priority 2)

Create `src/modules/resource/` with:
- `resource.module.ts`
- `resource.service.ts`
- `resource.controller.ts`

Implement endpoints:
- `POST /resources`
- `GET /resources`
- `GET /resources/:id`
- `PUT /resources/:id`
- `DELETE /resources/:id`
- `POST /projects/:id/resources` (allocate resource)
- `GET /projects/:id/resources`
- `DELETE /projects/:projectId/resources/:resourceId`
- `GET /resources/availability`

### 5. Create Notification Module (Priority 3)

Create `src/modules/notification/` with:
- `notification.module.ts`
- `notification.service.ts`
- `notification.controller.ts`

Implement endpoints:
- `GET /notifications`
- `GET /notifications/unread`
- `PUT /notifications/:id/read`
- `PUT /notifications/read-all`
- `DELETE /notifications/:id`

**Additional service methods:**
- `createTaskDeadlineNotifications()`: Scheduled job to check for upcoming deadlines
- `notifyUserOfTaskAssignment(taskId, userId)`
- `notifyBudgetAlert(projectId, amount)`

### 6. Create Risk Management Module (Priority 4)

Create `src/modules/risk/` with:
- `risk.module.ts`
- `risk.service.ts`
- `risk.controller.ts`

Implement endpoints:
- Risk Criteria: POST, GET, PUT, DELETE
- Risk Assessment: POST, GET, PUT
- `GET /projects/:id/risk-assessment`
- `PUT /projects/:id/risk-level`

**Key business logic:**
- Calculate project risk score based on active criteria
- Update project risk level automatically
- Trigger notifications for high/critical risks

### 7. Update Task Module

Add missing endpoints to `src/modules/task/`:
- `GET /tasks` (with filters for overdue, upcoming)
- `GET /tasks/:id`
- `PUT /tasks/:id`
- `DELETE /tasks/:id`
- `PUT /tasks/:id/assign`
- `PUT /tasks/:id/status`

**Update Task entity relationships:**
- Link tasks to projects
- Ensure notifications are created on task assignment
- Trigger deadline notifications

### 8. Create Authentication Module

Create `src/modules/auth/` with:
- `auth.module.ts`
- `auth.service.ts`
- `auth.controller.ts`

Implement:
- `POST /auth/register`
- `POST /auth/login` (return JWT token)
- `POST /auth/logout`
- `GET /auth/profile`
- `PUT /auth/profile`

### 9. Create Analytics Module

Create `src/modules/analytics/` with:
- `analytics.module.ts`
- `analytics.service.ts`
- `analytics.controller.ts`

Implement reporting endpoints:
- `GET /analytics/projects`
- `GET /analytics/tasks`
- `GET /analytics/resources`
- `GET /analytics/budget`
- `GET /reports/project/:id`
- `GET /reports/team-performance`

### 10. Add Scheduled Tasks

Install `@nestjs/schedule`:
```bash
npm install @nestjs/schedule
```

Create `src/tasks/scheduled-tasks.service.ts` for:
- Daily deadline notifications check
- Weekly risk assessment reviews
- Budget alert monitoring

## Testing Strategy

For each module, create:
1. Unit tests (`*.service.spec.ts`)
2. E2E tests in `test/` directory

Example test structure:
```typescript
describe('ProjectService', () => {
  it('should create a project', async () => {
    // Test implementation
  });
  
  it('should calculate project risk level', async () => {
    // Test risk calculation logic
  });
});
```

## Code Quality Checklist

Before considering a module complete:
- [ ] All endpoints documented with Swagger decorators
- [ ] DTOs validated with class-validator
- [ ] Authentication guards applied to protected routes
- [ ] Error handling implemented (try-catch blocks)
- [ ] Business logic tested with unit tests
- [ ] E2E tests for critical flows
- [ ] Code formatted with Prettier
- [ ] No ESLint errors

## Recommended Development Order

1. **Project Module** - Core functionality
2. **Authentication Module** - Required for protected routes
3. **Task Module (Extended)** - Build on existing implementation
4. **Notification Module** - Enables user engagement
5. **Resource Module** - Resource allocation features
6. **Risk Management Module** - Risk assessment features
7. **Analytics Module** - Reporting and insights
8. **Scheduled Tasks** - Automation

## Common Patterns

### Service Method Example
```typescript
async createProject(createProjectDto: CreateProjectDto): Promise<ProjectDto> {
  try {
    const user = await this.userRepository.findOne({ 
      where: { id: createProjectDto.ownerId } 
    });
    
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const project = this.projectRepository.create({
      ...createProjectDto,
      owner: user,
    });

    const savedProject = await this.projectRepository.save(project);
    return this.mapToDto(savedProject);
  } catch (error) {
    throw new InternalServerErrorException('Failed to create project');
  }
}
```

### Controller Endpoint Example
```typescript
@Post()
@UseGuards(JwtAuthGuard)
@ApiTags('Projects')
@ApiOperation({ summary: 'Create a new project' })
@ApiResponse({ status: 201, description: 'Project created successfully', type: ProjectDto })
@ApiResponse({ status: 401, description: 'Unauthorized' })
async createProject(@Body() createProjectDto: CreateProjectDto): Promise<ProjectDto> {
  return await this.projectService.createProject(createProjectDto);
}
```

## Resources

- [NestJS Documentation](https://docs.nestjs.com)
- [TypeORM Documentation](https://typeorm.io)
- [Class Validator](https://github.com/typestack/class-validator)
- [Swagger/OpenAPI](https://docs.nestjs.com/openapi/introduction)
