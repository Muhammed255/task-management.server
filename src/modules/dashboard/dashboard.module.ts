import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { Project } from '../../database/entity/project.entity';
import { Task } from '../../database/entity/task.entity';
import { ProjectResource } from '../../database/entity/project-resource.entity';
import { ProjectBudget } from '../../database/entity/project-budget.entity';
import { User } from '../../database/entity/user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Project,
      Task,
      ProjectResource,
      ProjectBudget,
      User,
    ]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
  exports: [DashboardService],
})
export class DashboardModule {}
