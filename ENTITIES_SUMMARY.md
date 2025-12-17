# Database Entities and DTOs Summary

This document provides an overview of all entities and DTOs created for the Collab-Flow Task Management Server.

## Entities Created

### Core Entities

1. **User** (`user.entity.ts`)
   - Basic user information
   - Relationships: tasks, ownedProjects, notifications, riskAssessments, taskManager

2. **Project** (`project.entity.ts`)
   - Project management with status tracking
   - Fields: name, description, status, startDate, endDate, riskLevel
   - Relationships: owner, tasks, budgets, projectResources, riskAssessments
   - Enums: ProjectStatus, RiskLevel

3. **Task** (`task.entity.ts`)
   - Task tracking with deadlines
   - Fields: title, description, dueDate, status, priority
   - Relationships: assignedTo (User), project, taskManager, analytics

4. **TaskManager** (`task-manager.entity.ts`)
   - Manages users and tasks
   - Relationships: users, tasks

### Resource Management

5. **Resource** (`resource.entity.ts`)
   - Resource definitions (human, equipment, materials, etc.)
   - Fields: name, type, description, quantity, isAvailable, costPerUnit
   - Enum: ResourceType (HUMAN, EQUIPMENT, MATERIAL, SOFTWARE, FACILITY)

6. **ProjectResource** (`project-resource.entity.ts`)
   - Join table for project-resource allocation
   - Fields: quantityAllocated, allocationStartDate, allocationEndDate
   - Relationships: project, resource

### Budget Management

7. **ProjectBudget** (`project-budget.entity.ts`)
   - Budget tracking per project
   - Fields: category, allocatedAmount, spentAmount, description
   - Enum: BudgetCategory (LABOR, MATERIALS, EQUIPMENT, SOFTWARE, SERVICES, OTHER)
   - Relationship: project

### Risk Management

8. **RiskCriteria** (`risk-criteria.entity.ts`)
   - Define risk assessment criteria
   - Fields: name, type, description, weightage, threshold, isActive
   - Enum: CriteriaType (8 types including BUDGET_OVERRUN, SCHEDULE_DELAY, etc.)
   - Relationship: riskAssessments

9. **RiskAssessment** (`risk-assessment.entity.ts`)
   - Project risk assessments
   - Fields: score, findings, mitigationPlan, status, assessmentDate
   - Enum: AssessmentStatus (PENDING, IN_PROGRESS, COMPLETED)
   - Relationships: project, criteria, assessedBy (User)

### Notifications

10. **Notification** (`notification.entity.ts`)
    - User notifications for various events
    - Fields: type, title, message, isRead, link
    - Enum: NotificationType (8 types including TASK_ASSIGNED, TASK_DEADLINE, etc.)
    - Relationship: user

### Analytics

11. **Analytics** (`analytics.entity.ts`)
    - Task analytics and metrics
    - Fields: completedTasks, overdueTasks, startDate, endDate, duration
    - Relationship: task

### Plan Management

12. **FreePlan** (`free-plan.entity.ts`)
13. **PremiumPlan** (`premium-plan.entity.ts`)
14. **PremiumFeature** (`premium-feature.entity.ts`)

## DTOs Created

### Project DTOs (`project.dto.ts`)
- `CreateProjectDto`
- `UpdateProjectDto`
- `ProjectDto`

### Budget DTOs (`project-budget.dto.ts`)
- `CreateProjectBudgetDto`
- `UpdateProjectBudgetDto`
- `ProjectBudgetDto`

### Resource DTOs (`resource.dto.ts`)
- `CreateResourceDto`
- `UpdateResourceDto`
- `ResourceDto`

### Project Resource DTOs (`project-resource.dto.ts`)
- `AllocateResourceDto`
- `ProjectResourceDto`

### Notification DTOs (`notification.dto.ts`)
- `CreateNotificationDto`
- `UpdateNotificationDto`
- `NotificationDto`

### Risk Criteria DTOs (`risk-criteria.dto.ts`)
- `CreateRiskCriteriaDto`
- `UpdateRiskCriteriaDto`
- `RiskCriteriaDto`

### Risk Assessment DTOs (`risk-assessment.dto.ts`)
- `CreateRiskAssessmentDto`
- `UpdateRiskAssessmentDto`
- `RiskAssessmentDto`

### Existing DTOs
- User DTOs (`user.dto.ts`)
- Task DTOs (`task.dto.ts`)
- Task Manager DTOs (`task-manager.dto.ts`)

## Next Steps

To complete the implementation:

1. **Create Module/Controller/Service** for each feature:
   - Project module
   - Resource module
   - Budget module (or include in Project module)
   - Risk management module
   - Notification module
   - Analytics module

2. **Update TypeORM Configuration** to include all new entities

3. **Generate and Run Migrations** for the new entities

4. **Implement Controllers** following the API endpoints defined in README.md

5. **Add Authentication Guards** where needed (most endpoints require JWT)

6. **Implement Business Logic** in services:
   - Budget tracking and alerts
   - Resource availability checking
   - Risk assessment calculations
   - Notification triggers for deadlines

7. **Add Validation** and error handling

8. **Write Tests** for each module

## Entity Relationships Overview

```
User
├── tasks (One-to-Many with Task)
├── ownedProjects (One-to-Many with Project)
├── notifications (One-to-Many with Notification)
└── riskAssessments (One-to-Many with RiskAssessment)

Project
├── owner (Many-to-One with User)
├── tasks (One-to-Many with Task)
├── budgets (One-to-Many with ProjectBudget)
├── projectResources (One-to-Many with ProjectResource)
└── riskAssessments (One-to-Many with RiskAssessment)

Task
├── assignedTo (Many-to-One with User)
├── project (Many-to-One with Project)
├── taskManager (Many-to-One with TaskManager)
└── analytics (One-to-Many with Analytics)

Resource
└── projectResources (One-to-Many with ProjectResource)

ProjectResource (Join Table)
├── project (Many-to-One with Project)
└── resource (Many-to-One with Resource)
```
