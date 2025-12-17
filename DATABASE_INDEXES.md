# Database Indexes and Constraints Summary

This document lists all indexes and unique constraints added to the database entities for improved query performance and data integrity.

## Unique Constraints

Unique constraints ensure data uniqueness and prevent duplicate entries.

### User Entity
- **username** - Ensures unique usernames across the system
- **email** - Ensures unique email addresses for user authentication

### TaskManager Entity
- **name** - Ensures unique task manager names

## Indexes

Indexes improve query performance for frequently queried columns and common filter operations.

### User Entity (`users` table)
- `email` - Fast lookup for authentication
- `username` - Fast lookup for user searches

### Project Entity (`projects` table)
- `status` - Filter projects by status (PLANNING, IN_PROGRESS, etc.)
- `riskLevel` - Find high-risk projects quickly
- `startDate, endDate` - Composite index for date range queries

### Task Entity (`tasks` table)
- `status` - Filter tasks by status
- `dueDate` - Find tasks by deadline
- `priority` - Sort/filter tasks by priority
- `status, dueDate` - Composite index for overdue/upcoming task queries

### Notification Entity (`notifications` table)
- `isRead` - Filter unread notifications
- `type` - Filter by notification type
- `createdAt` - Sort notifications by date
- `isRead, createdAt` - Composite index for recent unread notifications

### Resource Entity (`resources` table)
- `type` - Filter resources by type (HUMAN, EQUIPMENT, etc.)
- `isAvailable` - Find available resources
- `type, isAvailable` - Composite index for available resources of specific type

### ProjectResource Entity (`project_resources` table)
- `allocationStartDate, allocationEndDate` - Composite index for date range queries on resource allocations

### ProjectBudget Entity (`project_budgets` table)
- `category` - Filter budgets by category (LABOR, MATERIALS, etc.)

### RiskCriteria Entity (`risk_criteria` table)
- `type` - Filter criteria by type
- `isActive` - Find active criteria
- `type, isActive` - Composite index for active criteria of specific type

### RiskAssessment Entity (`risk_assessments` table)
- `status` - Filter assessments by status
- `assessmentDate` - Sort assessments by date
- `status, assessmentDate` - Composite index for recent assessments by status

### Analytics Entity (`analytics` table)
- `startDate, endDate` - Composite index for date range analytics queries

## Benefits

### Performance Improvements
1. **Faster Queries**: Indexes significantly speed up SELECT queries with WHERE, ORDER BY, and JOIN clauses
2. **Unique Constraints**: Prevent duplicate data at the database level (faster than application-level checks)
3. **Composite Indexes**: Optimize multi-column queries (e.g., finding overdue tasks)

### Common Query Patterns Optimized

#### User Queries
- Login by email: `WHERE email = ?`
- Find user by username: `WHERE username = ?`

#### Task Queries
- Overdue tasks: `WHERE status != 'COMPLETED' AND dueDate < NOW()`
- Upcoming tasks: `WHERE dueDate BETWEEN ? AND ?`
- High priority tasks: `WHERE priority > ? ORDER BY priority DESC`

#### Project Queries
- Active projects: `WHERE status IN ('IN_PROGRESS', 'PLANNING')`
- Risky projects: `WHERE riskLevel IN ('HIGH', 'CRITICAL')`
- Projects by date range: `WHERE startDate >= ? AND endDate <= ?`

#### Notification Queries
- Unread notifications: `WHERE isRead = false ORDER BY createdAt DESC`
- Recent alerts: `WHERE type = 'RISK_ALERT' AND createdAt > ?`

#### Resource Queries
- Available human resources: `WHERE type = 'HUMAN' AND isAvailable = true`
- Equipment availability: `WHERE type = 'EQUIPMENT' AND isAvailable = true`

#### Risk Queries
- Active risk criteria: `WHERE isActive = true`
- Pending assessments: `WHERE status = 'PENDING' ORDER BY assessmentDate`

## Migration Considerations

When generating migrations for these indexes:

1. **Existing Data**: Ensure no duplicate values exist for unique constraints before migration
2. **Index Creation**: Large tables may take time to create indexes - consider maintenance windows
3. **Performance**: Creating indexes on large tables may lock tables temporarily
4. **Monitoring**: Monitor query performance after index creation to verify improvements

## Recommended Next Steps

1. Generate migration: `npm run typeorm:migration:generate -- -n AddIndexesAndConstraints`
2. Review the generated migration file
3. Test migration on development database
4. Run migration: `npm run typeorm:migration:run`
5. Verify indexes created: Check with database tools or queries like `SHOW INDEX FROM users`

## Future Optimization

Consider adding these indexes if needed based on query patterns:

- Full-text search indexes for `project.name`, `task.title`, `task.description`
- Partial indexes for specific conditions (e.g., only index non-deleted records)
- Covering indexes for frequently accessed column combinations
- Index on foreign keys if not automatically created by the database
