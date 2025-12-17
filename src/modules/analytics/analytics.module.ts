import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Analytics } from 'src/database/entity/analytics.entity';
import { Project } from 'src/database/entity/project.entity';
import { ProjectBudget } from 'src/database/entity/project-budget.entity';
import { ProjectResource } from 'src/database/entity/project-resource.entity';
import { Resource } from 'src/database/entity/resource.entity';
import { Task } from 'src/database/entity/task.entity';
import { User } from 'src/database/entity/user.entity';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';
import { JwtModule } from '@nestjs/jwt';
import { configService } from 'src/config/config.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Analytics,
      Project,
      Task,
      Resource,
      ProjectResource,
      ProjectBudget,
      User,
    ]),
    JwtModule.register({
      secret: configService.jwtSecret,
      signOptions: { expiresIn: configService.jwtExpiration },
    }),
  ],
  controllers: [AnalyticsController],
  providers: [AnalyticsService],
  exports: [AnalyticsService],
})
export class AnalyticsModule {}
